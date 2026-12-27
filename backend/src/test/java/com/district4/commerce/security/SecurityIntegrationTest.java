package com.district4.commerce.security;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Runs the whole app on an in-memory database and checks who can do what. */
@SpringBootTest(properties = {
    "app.admin.email=admin@example.com",
    "app.admin.password=correct-horse-battery",
    "stripe.webhook.secret=whsec_test"
})
@AutoConfigureMockMvc
class SecurityIntegrationTest {

    private static final String ORDER = """
        {"customerName":"Jane Smith","email":"jane@example.com","shippingAddress":"123 Main St",
         "items":[{"productId":"d4-bts-notebook-001","quantity":1,"price":0.01}],"totalCents":1}""";

    @Autowired private MockMvc mvc;

    @Test
    void visitorsCanBrowseButNotReachOrdersOrAdminActions() throws Exception {
        mvc.perform(get("/api/products")).andExpect(status().isOk());
        mvc.perform(get("/api/orders")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/orders/mine")).andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/orders"), ORDER)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/products/sync").with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/anything-else")).andExpect(status().isUnauthorized());
    }

    @Test
    void customersCannotUseAdminEndpoints() throws Exception {
        MockHttpSession customer = register("customer@example.com");

        mvc.perform(get("/api/orders").session(customer)).andExpect(status().isForbidden());
        mvc.perform(json(patch("/api/orders/1/status"), "{\"status\":\"SHIPPED\"}").session(customer))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/products/sync").with(csrf()).session(customer)).andExpect(status().isForbidden());
    }

    @Test
    void registrationIgnoresARequestedAdminRole() throws Exception {
        mvc.perform(json(post("/api/auth/register"), """
                {"email":"sneaky@example.com","password":"password123","firstName":"S","lastName":"N","role":"ADMIN"}"""))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.role").value("CUSTOMER"))
            .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void serverSetsPricesAndCustomersSeeOnlyTheirOwnOrders() throws Exception {
        MockHttpSession buyer = register("buyer@example.com");
        MockHttpSession stranger = register("stranger@example.com");

        // ORDER asks to pay one cent. The notebook costs $18.00.
        MvcResult placed = mvc.perform(json(post("/api/orders"), ORDER).session(buyer))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.items[0].unitPriceCents").value(1800))
            .andExpect(jsonPath("$.totalCents").value(1800 + 799 + 144))
            .andReturn();
        Integer id = JsonPath.read(placed.getResponse().getContentAsString(), "$.id");

        mvc.perform(get("/api/orders/mine").session(buyer)).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/orders/mine").session(stranger)).andExpect(jsonPath("$", hasSize(0)));

        MockHttpSession admin = login("admin@example.com", "correct-horse-battery");
        mvc.perform(get("/api/orders").session(admin)).andExpect(status().isOk());
        mvc.perform(json(patch("/api/orders/" + id + "/status"), "{\"status\":\"SHIPPED\"}").session(admin))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("SHIPPED"));
    }

    @Test
    void invalidOrdersAreRejected() throws Exception {
        MockHttpSession buyer = register("invalid@example.com");

        for (String quantity : new String[] {"0", "-5", "100", "null"}) {
            mvc.perform(json(post("/api/orders"), ORDER.replace("\"quantity\":1", "\"quantity\":" + quantity)).session(buyer))
                .andExpect(status().isBadRequest());
        }
        mvc.perform(json(post("/api/orders"), "not json").session(buyer)).andExpect(status().isBadRequest());
    }

    @Test
    void checkoutRejectsAVariantFromAnotherProduct() throws Exception {
        MockHttpSession buyer = register("variant@example.com");

        mvc.perform(json(post("/api/checkout"), """
                {"items":[{"productId":"d4-vt-sticker-001","variantId":"d4-bts-backpack-001-blk","quantity":1}]}""").session(buyer))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Variant does not belong to product: d4-vt-sticker-001"));
    }

    @Test
    void changesNeedACsrfTokenAndTheFirstVisitProvidesOne() throws Exception {
        mvc.perform(get("/api/auth/me"))
            .andExpect(status().isNoContent())
            .andExpect(cookie().exists("XSRF-TOKEN"));
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@example.com\",\"password\":\"correct-horse-battery\"}"))
            .andExpect(status().isForbidden());
    }

    @Test
    void stripeWebhookSkipsCsrfButStillChecksTheSignature() throws Exception {
        mvc.perform(post("/api/webhooks/stripe").header("Stripe-Signature", "t=1,v1=bad")
                .contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        MockHttpSession session = register("leaving@example.com");
        mvc.perform(get("/api/auth/me").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("leaving@example.com"));

        mvc.perform(post("/api/auth/logout").with(csrf()).session(session)).andExpect(status().isNoContent());
        assertThat(session.isInvalid()).isTrue();
    }

    @Test
    void wrongPasswordIsRejected() throws Exception {
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"admin@example.com\",\"password\":\"nope\"}"))
            .andExpect(status().isUnauthorized());
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder json(
            org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder request, String body) {
        return request.with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private MockHttpSession register(String email) throws Exception {
        return sessionOf(mvc.perform(json(post("/api/auth/register"), """
            {"email":"%s","password":"password123","firstName":"Test","lastName":"User"}""".formatted(email)))
            .andExpect(status().isCreated()).andReturn());
    }

    private MockHttpSession login(String email, String password) throws Exception {
        return sessionOf(mvc.perform(json(post("/api/auth/login"),
            "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)))
            .andExpect(status().isOk()).andReturn());
    }

    private static MockHttpSession sessionOf(MvcResult result) {
        return (MockHttpSession) result.getRequest().getSession(false);
    }
}

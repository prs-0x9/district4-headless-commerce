package com.district4.commerce.controller;

import com.district4.commerce.dto.checkout.ShippingAddress;
import com.district4.commerce.dto.printify.OrderDetails;
import com.district4.commerce.service.PrintifySyncService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WebhookControllerTest {

    @Mock
    private PrintifySyncService printifySyncService;

    private WebhookController controller;

    // Use a real ObjectMapper so JSON deserialization matches the real application path
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String RAW_PAYLOAD = "{\"id\":\"evt_test\"}";
    private static final String SIG_HEADER  = "t=1000,v1=abc";
    private static final String SECRET      = "whsec_test_secret";

    @BeforeEach
    void setUp() {
        controller = new WebhookController(printifySyncService, objectMapper);
        ReflectionTestUtils.setField(controller, "webhookSecret", SECRET);
    }

    // ── Guard rails ──────────────────────────────────────────────────────────

    @Test
    void blankWebhookSecret_returns500_withoutCallingService() {
        ReflectionTestUtils.setField(controller, "webhookSecret", "");

        ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, SIG_HEADER);

        assertThat(res.getStatusCode().value()).isEqualTo(500);
        verifyNoInteractions(printifySyncService);
    }

    @Test
    void invalidSignature_returns400_withoutCallingService() {
        try (MockedStatic<Webhook> wh = Mockito.mockStatic(Webhook.class)) {
            wh.when(() -> Webhook.constructEvent(anyString(), anyString(), anyString()))
              .thenThrow(new SignatureVerificationException("bad sig", SIG_HEADER));

            ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, "tampered");

            assertThat(res.getStatusCode().value()).isEqualTo(400);
            verifyNoInteractions(printifySyncService);
        }
    }

    // ── payment_intent.succeeded — happy path ────────────────────────────────

    @Test
    void succeededEvent_parsesShippingCorrectly_andCreatesOrder() throws Exception {
        ShippingAddress addr = addr(
                "Jane Smith", "456 Park Ave", "Apt 7B",
                "Brooklyn", "NY", "11201", "US", "7185559876"
        );
        Map<String, String> meta = meta(addr, "jane@example.com", "shop_42", "9876543", 2);

        // Build the mock first: Mockito forbids stubbing inside another thenReturn()
        Event stripeEvent = event("payment_intent.succeeded", "pi_abc123", meta);

        try (MockedStatic<Webhook> wh = Mockito.mockStatic(Webhook.class)) {
            wh.when(() -> Webhook.constructEvent(anyString(), anyString(), anyString()))
              .thenReturn(stripeEvent);

            when(printifySyncService.createOrder(any())).thenReturn("pfy_order_99");

            ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, SIG_HEADER);
            assertThat(res.getStatusCode().value()).isEqualTo(200);

            ArgumentCaptor<OrderDetails> captor = ArgumentCaptor.forClass(OrderDetails.class);
            verify(printifySyncService).createOrder(captor.capture());
            OrderDetails order = captor.getValue();

            // Intent / shop metadata
            assertThat(order.getEmail()).isEqualTo("jane@example.com");
            assertThat(order.getShopId()).isEqualTo("shop_42");
            assertThat(order.getStripePaymentIntentId()).isEqualTo("pi_abc123");

            // Items JSON deserialization
            assertThat(order.getItems()).hasSize(1);
            assertThat(order.getItems().get(0).getVariantId()).isEqualTo("9876543");
            assertThat(order.getItems().get(0).getQuantity()).isEqualTo(2);

            // Shipping JSON deserialization — every field verified
            ShippingAddress s = order.getShippingAddress();
            assertThat(s).isNotNull();
            assertThat(s.getName()).isEqualTo("Jane Smith");
            assertThat(s.getLine1()).isEqualTo("456 Park Ave");
            assertThat(s.getLine2()).isEqualTo("Apt 7B");
            assertThat(s.getCity()).isEqualTo("Brooklyn");
            assertThat(s.getState()).isEqualTo("NY");
            assertThat(s.getPostalCode()).isEqualTo("11201");
            assertThat(s.getCountry()).isEqualTo("US");
            assertThat(s.getPhone()).isEqualTo("7185559876");
        }
    }

    // ── payment_intent.succeeded — abort conditions ──────────────────────────

    @Test
    void succeededEvent_missingItemsMetadata_neverCallsService() throws Exception {
        Map<String, String> meta = new HashMap<>();
        meta.put("email", "test@example.com");
        meta.put("shopId", "shop_1");
        // no "items" key → should abort early

        // Build the mock first: Mockito forbids stubbing inside another thenReturn()
        Event stripeEvent = event("payment_intent.succeeded", "pi_no_items", meta);

        try (MockedStatic<Webhook> wh = Mockito.mockStatic(Webhook.class)) {
            wh.when(() -> Webhook.constructEvent(anyString(), anyString(), anyString()))
              .thenReturn(stripeEvent);

            ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, SIG_HEADER);

            assertThat(res.getStatusCode().value()).isEqualTo(200); // always 200 to Stripe
            verifyNoInteractions(printifySyncService);
        }
    }

    @Test
    void succeededEvent_incompleteShipping_abortsOrderCreation() throws Exception {
        // name present but line1, city, postalCode, country, email all missing
        ShippingAddress incomplete = addr("John Doe", null, null, null, null, null, null, null);
        Map<String, String> meta = meta(incomplete, "", "shop_1", "1234567", 1);

        // Build the mock first: Mockito forbids stubbing inside another thenReturn()
        Event stripeEvent = event("payment_intent.succeeded", "pi_bad_addr", meta);

        try (MockedStatic<Webhook> wh = Mockito.mockStatic(Webhook.class)) {
            wh.when(() -> Webhook.constructEvent(anyString(), anyString(), anyString()))
              .thenReturn(stripeEvent);

            ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, SIG_HEADER);

            assertThat(res.getStatusCode().value()).isEqualTo(200);
            verifyNoInteractions(printifySyncService);
        }
    }

    // ── Unhandled event type ──────────────────────────────────────────────────

    @Test
    void unknownEventType_returns200_andIsNoOp() {
        try (MockedStatic<Webhook> wh = Mockito.mockStatic(Webhook.class)) {
            Event mock = Mockito.mock(Event.class);
            when(mock.getType()).thenReturn("customer.subscription.created");
            when(mock.getId()).thenReturn("evt_ignored");

            wh.when(() -> Webhook.constructEvent(anyString(), anyString(), anyString()))
              .thenReturn(mock);

            ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, SIG_HEADER);

            assertThat(res.getStatusCode().value()).isEqualTo(200);
            verifyNoInteractions(printifySyncService);
        }
    }

    // ── payment_intent.payment_failed ────────────────────────────────────────

    @Test
    void paymentFailedEvent_returns200_withoutCreatingOrder() throws Exception {
        PaymentIntent mockIntent = Mockito.mock(PaymentIntent.class);
        when(mockIntent.getId()).thenReturn("pi_failed_123");
        when(mockIntent.getLastPaymentError()).thenReturn(null);

        EventDataObjectDeserializer mockDeser = Mockito.mock(EventDataObjectDeserializer.class);
        when(mockDeser.getObject()).thenReturn(Optional.of(mockIntent));

        Event mockEvent = Mockito.mock(Event.class);
        when(mockEvent.getType()).thenReturn("payment_intent.payment_failed");
        when(mockEvent.getId()).thenReturn("evt_failed");
        when(mockEvent.getDataObjectDeserializer()).thenReturn(mockDeser);

        try (MockedStatic<Webhook> wh = Mockito.mockStatic(Webhook.class)) {
            wh.when(() -> Webhook.constructEvent(anyString(), anyString(), anyString()))
              .thenReturn(mockEvent);

            ResponseEntity<String> res = controller.handleStripeWebhook(RAW_PAYLOAD, SIG_HEADER);

            assertThat(res.getStatusCode().value()).isEqualTo(200);
            verifyNoInteractions(printifySyncService);
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    /** Builds a mock Stripe Event for payment_intent events. */
    private Event event(String type, String intentId, Map<String, String> metadata) {
        PaymentIntent intent = Mockito.mock(PaymentIntent.class);
        when(intent.getId()).thenReturn(intentId);
        when(intent.getAmount()).thenReturn(5900L);
        when(intent.getCurrency()).thenReturn("usd");
        when(intent.getMetadata()).thenReturn(metadata);

        EventDataObjectDeserializer deser = Mockito.mock(EventDataObjectDeserializer.class);
        when(deser.getObject()).thenReturn(Optional.of(intent));

        Event ev = Mockito.mock(Event.class);
        when(ev.getType()).thenReturn(type);
        when(ev.getId()).thenReturn("evt_" + intentId);
        when(ev.getDataObjectDeserializer()).thenReturn(deser);
        return ev;
    }

    /** Serialises a ShippingAddress into the metadata map the controller expects. */
    private Map<String, String> meta(
            ShippingAddress addr, String email, String shopId,
            String variantId, int qty) throws Exception {
        String itemsJson = String.format(
                "[{\"productId\":\"prod_1\",\"variantId\":\"%s\",\"quantity\":%d}]",
                variantId, qty);
        String shippingJson = objectMapper.writeValueAsString(addr);
        Map<String, String> map = new HashMap<>();
        map.put("items", itemsJson);
        map.put("shipping", shippingJson);
        map.put("email", email);
        map.put("shopId", shopId);
        return map;
    }

    private ShippingAddress addr(
            String name, String line1, String line2,
            String city, String state, String postalCode,
            String country, String phone) {
        ShippingAddress a = new ShippingAddress();
        a.setName(name);
        a.setLine1(line1);
        a.setLine2(line2);
        a.setCity(city);
        a.setState(state);
        a.setPostalCode(postalCode);
        a.setCountry(country);
        a.setPhone(phone);
        return a;
    }
}

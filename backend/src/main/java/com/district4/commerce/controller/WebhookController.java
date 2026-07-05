package com.district4.commerce.controller;

import com.district4.commerce.dto.checkout.CheckoutItem;
import com.district4.commerce.dto.checkout.ShippingAddress;
import com.district4.commerce.dto.printify.OrderDetails;
import com.stripe.model.checkout.Session;
import com.district4.commerce.dto.printify.OrderItem;
import com.district4.commerce.service.PrintifySyncService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.PaymentIntent;
import com.stripe.model.StripeObject;
import com.stripe.net.Webhook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/webhooks")
public class WebhookController {

    private static final Logger log = LoggerFactory.getLogger(WebhookController.class);

    private final PrintifySyncService printifySyncService;
    private final ObjectMapper objectMapper;

    @Value("${stripe.webhook.secret:}")
    private String webhookSecret;

    public WebhookController(PrintifySyncService printifySyncService, ObjectMapper objectMapper) {
        this.printifySyncService = printifySyncService;
        this.objectMapper = objectMapper;
    }

    /**
     * Receives Stripe webhook events. The raw body is required for HMAC signature
     * verification — do NOT let any middleware parse or buffer this differently.
     *
     * In local development, forward events with:
     *   stripe listen --forward-to localhost:8080/api/webhooks/stripe
     */
    @PostMapping("/stripe")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        // ── 1. Verify signature ──────────────────────────────────────────────
        if (webhookSecret == null || webhookSecret.isBlank()) {
            log.error("STRIPE_WEBHOOK_SECRET is not configured — rejecting all webhook events");
            return ResponseEntity.status(500).body("Webhook secret not configured");
        }

        Event event;
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.warn("Stripe webhook signature verification failed: {}", e.getMessage());
            return ResponseEntity.status(400).body("Invalid signature");
        } catch (Exception e) {
            log.error("Failed to parse Stripe webhook payload: {}", e.getMessage());
            return ResponseEntity.status(400).body("Malformed payload");
        }

        log.info("Stripe event received: type={} id={}", event.getType(), event.getId());

        // ── 2. Route event ───────────────────────────────────────────────────
        try {
            switch (event.getType()) {
                case "payment_intent.succeeded" -> handlePaymentIntentSucceeded(event);
                case "payment_intent.payment_failed" -> handlePaymentFailed(event);
                case "checkout.session.completed" -> handleCheckoutSessionCompleted(event);
                default -> log.debug("Unhandled Stripe event type: {}", event.getType());
            }
        } catch (Exception e) {
            // Return 200 so Stripe does not retry — log for manual investigation
            log.error("Error processing Stripe event {} [{}]: {}",
                    event.getType(), event.getId(), e.getMessage(), e);
        }

        // Always acknowledge receipt to Stripe
        return ResponseEntity.ok("OK");
    }

    // ── Event handlers ───────────────────────────────────────────────────────

    private void handlePaymentIntentSucceeded(Event event) throws Exception {
        PaymentIntent intent = deserializePaymentIntent(event);
        String intentId = intent.getId();
        Map<String, String> metadata = intent.getMetadata();

        log.info("payment_intent.succeeded: intentId={} amount={} currency={}",
                intentId, intent.getAmount(), intent.getCurrency());

        String itemsJson = metadata.get("items");
        String shippingJson = metadata.get("shipping");
        String email = metadata.getOrDefault("email", "");
        String shopId = metadata.getOrDefault("shopId", "");

        if (itemsJson == null || itemsJson.isBlank()) {
            log.error("Missing 'items' metadata on PaymentIntent {} — cannot fulfill order", intentId);
            return;
        }

        if (shippingJson == null || shippingJson.isBlank() || shippingJson.equals("{}")) {
            log.warn("Missing or empty 'shipping' metadata on PaymentIntent {} — order will have no address", intentId);
            shippingJson = null;
        }

        List<CheckoutItem> checkoutItems = objectMapper.readValue(
                itemsJson, new TypeReference<>() {});

        List<OrderItem> orderItems = checkoutItems.stream()
                .map(i -> new OrderItem(i.getVariantId(), i.getQuantity()))
                .toList();

        ShippingAddress shipping = shippingJson != null
                ? objectMapper.readValue(shippingJson, ShippingAddress.class)
                : null;

        // ── Shipping field audit ────────────────────────────────────────────
        // Log the full address mapping so we can verify Printify field alignment in logs.
        // Printify required fields: first_name, last_name, email, address1, city, zip, country.
        logShippingMapping(intentId, shipping, email);

        if (!isShippingValid(shipping, email)) {
            log.error("Aborting Printify order for PaymentIntent {} — incomplete shipping address (see field audit above)",
                    intentId);
            return;
        }

        OrderDetails orderDetails = new OrderDetails(shopId, email, shipping, orderItems, intentId);

        log.info("Triggering Printify order for PaymentIntent {} ({} items)", intentId, orderItems.size());
        String printifyOrderId = printifySyncService.createOrder(orderDetails);
        log.info("Printify order created: orderId={} paymentIntent={}", printifyOrderId, intentId);
    }

    /**
     * Logs the exact field mapping from our ShippingAddress DTO to Printify's
     * address_to JSON structure. Each log line shows the Printify field name on
     * the left and the source value on the right so CI log searches like
     * "Printify[zip]" immediately reveal what was sent.
     */
    private void logShippingMapping(String intentId, ShippingAddress addr, String email) {
        log.info("Shipping field audit for PaymentIntent {}:", intentId);
        if (addr == null) {
            log.warn("  ShippingAddress is null — all Printify address fields will be empty");
            return;
        }
        // Split name into first/last the same way mapShippingAddress() does,
        // so we can surface the split result in logs before Printify sees it.
        String fullName = addr.getName() != null ? addr.getName().trim() : "";
        int spaceIdx = fullName.indexOf(' ');
        String firstName = spaceIdx > 0 ? fullName.substring(0, spaceIdx) : fullName;
        String lastName  = spaceIdx > 0 ? fullName.substring(spaceIdx + 1) : "";

        log.info("  Printify[first_name] ← '{}' (from name='{}')", firstName, fullName);
        log.info("  Printify[last_name]  ← '{}' (from name='{}')", lastName, fullName);
        log.info("  Printify[email]      ← '{}'", email);
        log.info("  Printify[address1]   ← line1='{}'", addr.getLine1());
        log.info("  Printify[address2]   ← line2='{}'", addr.getLine2());
        log.info("  Printify[city]       ← city='{}'", addr.getCity());
        log.info("  Printify[region]     ← state='{}'", addr.getState());
        log.info("  Printify[zip]        ← postalCode='{}'", addr.getPostalCode());
        log.info("  Printify[country]    ← country='{}'", addr.getCountry());
        log.info("  Printify[phone]      ← phone='{}'", addr.getPhone());
    }

    /** Returns true only when all Printify-required address fields are present. */
    private boolean isShippingValid(ShippingAddress addr, String email) {
        if (addr == null) {
            log.error("  VALIDATION FAIL: ShippingAddress is null");
            return false;
        }
        boolean valid = true;
        if (isBlank(addr.getName())) {
            log.error("  VALIDATION FAIL: name is blank — Printify requires first_name / last_name");
            valid = false;
        }
        if (isBlank(email)) {
            log.error("  VALIDATION FAIL: email is blank — required by Printify");
            valid = false;
        }
        if (isBlank(addr.getLine1())) {
            log.error("  VALIDATION FAIL: line1 (address1) is blank — required by Printify");
            valid = false;
        }
        if (isBlank(addr.getCity())) {
            log.error("  VALIDATION FAIL: city is blank — required by Printify");
            valid = false;
        }
        if (isBlank(addr.getPostalCode())) {
            log.error("  VALIDATION FAIL: postalCode (zip) is blank — required by Printify");
            valid = false;
        }
        if (isBlank(addr.getCountry())) {
            log.error("  VALIDATION FAIL: country is blank — required by Printify");
            valid = false;
        }
        return valid;
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private void handleCheckoutSessionCompleted(Event event) throws Exception {
        Session session = deserializeCheckoutSession(event);
        Map<String, String> metadata = session.getMetadata();

        log.info("checkout.session.completed: sessionId={} amount={} currency={}",
                session.getId(), session.getAmountTotal(), session.getCurrency());

        String itemsJson = metadata.get("items");
        String shopId = metadata.getOrDefault("shopId", "");
        String email = session.getCustomerDetails() != null
                ? session.getCustomerDetails().getEmail()
                : metadata.getOrDefault("email", "");

        if (itemsJson == null || itemsJson.isBlank()) {
            log.error("Missing 'items' metadata on Checkout Session {} — cannot fulfill order", session.getId());
            return;
        }

        List<CheckoutItem> checkoutItems = objectMapper.readValue(itemsJson, new TypeReference<>() {});
        List<OrderItem> orderItems = checkoutItems.stream()
                .map(i -> new OrderItem(i.getVariantId(), i.getQuantity()))
                .toList();

        // Extract shipping address from Stripe Checkout Session's collected shipping details
        ShippingAddress shipping = null;
        try {
            var sd = session.getShippingDetails();
            if (sd != null && sd.getAddress() != null) {
                var addr = sd.getAddress();
                shipping = new ShippingAddress();
                shipping.setName(sd.getName());
                shipping.setLine1(addr.getLine1());
                shipping.setLine2(addr.getLine2());
                shipping.setCity(addr.getCity());
                shipping.setState(addr.getState());
                shipping.setPostalCode(addr.getPostalCode());
                shipping.setCountry(addr.getCountry());
            }
        } catch (Exception ex) {
            log.warn("Could not extract shipping details from Checkout Session {} — order may lack address: {}",
                    session.getId(), ex.getMessage());
        }

        logShippingMapping(session.getId(), shipping, email);

        if (!isShippingValid(shipping, email)) {
            log.error("Aborting Printify order for Checkout Session {} — incomplete shipping address", session.getId());
            return;
        }

        OrderDetails orderDetails = new OrderDetails(shopId, email, shipping, orderItems, session.getId());
        log.info("Triggering Printify order for Checkout Session {} ({} items)", session.getId(), orderItems.size());
        String printifyOrderId = printifySyncService.createOrder(orderDetails);
        log.info("Printify order created: orderId={} checkoutSession={}", printifyOrderId, session.getId());
    }

    private void handlePaymentFailed(Event event) throws Exception {
        PaymentIntent intent = deserializePaymentIntent(event);
        log.warn("payment_intent.payment_failed: intentId={} lastError={}",
                intent.getId(),
                intent.getLastPaymentError() != null ? intent.getLastPaymentError().getMessage() : "unknown");
    }

    // ── Deserialization helper ───────────────────────────────────────────────

    private PaymentIntent deserializePaymentIntent(Event event) {
        EventDataObjectDeserializer deserializer = event.getDataObjectDeserializer();
        Optional<StripeObject> optional = deserializer.getObject();
        if (optional.isEmpty()) {
            throw new IllegalStateException(
                    "Could not deserialize Stripe event data — possible API version mismatch. " +
                    "Event type: " + event.getType() + ", apiVersion: " + event.getApiVersion());
        }
        return (PaymentIntent) optional.get();
    }

    private Session deserializeCheckoutSession(Event event) {
        EventDataObjectDeserializer deserializer = event.getDataObjectDeserializer();
        Optional<StripeObject> optional = deserializer.getObject();
        if (optional.isEmpty()) {
            throw new IllegalStateException(
                    "Could not deserialize checkout.session event data — possible API version mismatch. " +
                    "Event type: " + event.getType() + ", apiVersion: " + event.getApiVersion());
        }
        return (Session) optional.get();
    }
}

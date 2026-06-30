package com.district4.commerce.controller;

import com.district4.commerce.dto.checkout.CheckoutRequest;
import com.district4.commerce.dto.checkout.CheckoutResponse;
import com.district4.commerce.model.Product;
import com.district4.commerce.repository.ProductRepository;
import com.district4.commerce.service.InventoryCheckService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/checkout")
@CrossOrigin(origins = "http://localhost:3000")
public class CheckoutController {

    private static final Logger log = LoggerFactory.getLogger(CheckoutController.class);

    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;
    private final InventoryCheckService inventoryCheckService;

    @Value("${stripe.api.key:}")
    private String stripeApiKey;

    @Value("${printify.shop.id:}")
    private String configuredShopId;

    public CheckoutController(ProductRepository productRepository, ObjectMapper objectMapper,
                               InventoryCheckService inventoryCheckService) {
        this.productRepository = productRepository;
        this.objectMapper = objectMapper;
        this.inventoryCheckService = inventoryCheckService;
    }

    @PostMapping
    public ResponseEntity<?> createPaymentIntent(@RequestBody CheckoutRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No items in request"));
        }

        // Prices are authoritative from the DB — never trust the client
        long totalCents = 0;
        for (var item : request.getItems()) {
            Product product = productRepository.findById(item.getProductId()).orElse(null);
            if (product == null) {
                log.warn("Product not found during checkout: {}", item.getProductId());
                return ResponseEntity.badRequest().body(
                        Map.of("error", "Product not found: " + item.getProductId()));
            }

            // Live inventory gate — checks Printify's stock API before charging
            if (!inventoryCheckService.isVariantAvailable(item.getProductId(), item.getVariantId())) {
                log.warn("Checkout blocked: variant {} of product {} is out of stock",
                        item.getVariantId(), item.getProductId());
                return ResponseEntity.unprocessableEntity()
                        .body(Map.of("error", "ITEM_OUT_OF_STOCK",
                                     "variantId", item.getVariantId(),
                                     "productId", item.getProductId()));
            }

            totalCents += (long) product.getPrice() * item.getQuantity();
        }

        if (totalCents <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Order total must be greater than zero"));
        }

        try {
            Stripe.apiKey = stripeApiKey;

            // Serialize items and shipping into metadata for the webhook to consume later
            String itemsJson = objectMapper.writeValueAsString(request.getItems());
            String shippingJson = request.getShippingAddress() != null
                    ? objectMapper.writeValueAsString(request.getShippingAddress())
                    : "{}";

            String shopId = (request.getShopId() != null && !request.getShopId().isBlank())
                    ? request.getShopId()
                    : configuredShopId;

            Map<String, String> metadata = new HashMap<>();
            metadata.put("items", truncate(itemsJson, 499));
            metadata.put("shipping", truncate(shippingJson, 499));
            metadata.put("email", request.getEmail() != null ? request.getEmail() : "");
            metadata.put("shopId", shopId != null ? shopId : "");

            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(totalCents)
                    .setCurrency("usd")
                    .setReceiptEmail(request.getEmail())
                    .setAutomaticPaymentMethods(
                            PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                    .setEnabled(true)
                                    .build())
                    .putAllMetadata(metadata)
                    .build();

            PaymentIntent intent = PaymentIntent.create(params);
            log.info("Created PaymentIntent {} for ${} cents", intent.getId(), totalCents);

            return ResponseEntity.ok(new CheckoutResponse(intent.getClientSecret(), intent.getId()));

        } catch (JsonProcessingException e) {
            log.error("Failed to serialize checkout metadata: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of("error", "Serialization error"));
        } catch (StripeException e) {
            log.error("Stripe error creating PaymentIntent: {} ({})", e.getMessage(), e.getCode());
            return ResponseEntity.internalServerError().body(Map.of("error", "Payment provider error"));
        }
    }

    /** Stripe metadata values are capped at 500 characters. */
    private String truncate(String value, int maxLen) {
        return value.length() > maxLen ? value.substring(0, maxLen) : value;
    }
}

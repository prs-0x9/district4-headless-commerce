package com.district4.commerce.service;

import com.district4.commerce.dto.printify.PrintifyProduct;
import com.district4.commerce.dto.printify.PrintifyVariant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
public class InventoryCheckService {

    private static final Logger log = LoggerFactory.getLogger(InventoryCheckService.class);
    private static final String PRINTIFY_API_BASE = "https://api.printify.com";

    private final WebClient webClient;

    @Value("${printify.shop.id:}")
    private String configuredShopId;

    public InventoryCheckService(
            WebClient.Builder webClientBuilder,
            @Value("${printify.api.key:}") String apiKey) {
        this.webClient = webClientBuilder
                .baseUrl(PRINTIFY_API_BASE)
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .build();
    }

    /**
     * Calls Printify's live product API to verify that {@code variantId} is both
     * enabled by the merchant and available in stock.
     *
     * <p>Fail-open policy: if the Printify API is unreachable or returns an unexpected
     * error, this method returns {@code true} so that transient connectivity issues do
     * not block legitimate purchases. Only an explicit {@code is_available=false} or
     * {@code is_enabled=false} on the variant triggers a {@code false} result.
     *
     * @param productId Printify product ID (same as stored in our products table)
     * @param variantId Printify variant ID as a string (will be parsed to long for matching)
     * @return {@code true} if the variant may be purchased, {@code false} if it is out of stock
     * @throws IllegalArgumentException if {@code variantId} cannot be parsed as a long
     */
    public boolean isVariantAvailable(String productId, String variantId) {
        if (configuredShopId == null || configuredShopId.isBlank()) {
            log.warn("InventoryCheckService: printify.shop.id not configured — skipping live check (fail-open)");
            return true;
        }

        long variantIdLong;
        try {
            variantIdLong = Long.parseLong(variantId);
        } catch (NumberFormatException e) {
            // Non-numeric IDs belong to local concept/seeded products — Printify has no record of
            // them, so fail-open to allow checkout to proceed.
            log.info("InventoryCheckService: variantId '{}' is non-numeric (local concept product) — fail-open",
                    variantId);
            return true;
        }

        try {
            PrintifyProduct product = webClient.get()
                    .uri("/v1/shops/{shopId}/products/{productId}.json",
                            configuredShopId, productId)
                    .retrieve()
                    .bodyToMono(PrintifyProduct.class)
                    .block();

            if (product == null || product.getVariants() == null) {
                log.warn("InventoryCheckService: product '{}' returned null or no variants — fail-open",
                        productId);
                return true;
            }

            for (PrintifyVariant v : product.getVariants()) {
                if (v.getId() == variantIdLong) {
                    boolean available = v.isEnabled() && v.isAvailable();
                    log.info("InventoryCheckService: variant={} product={} enabled={} available={} → checkout={}",
                            variantId, productId, v.isEnabled(), v.isAvailable(), available);
                    return available;
                }
            }

            log.warn("InventoryCheckService: variant '{}' not found in product '{}' — fail-open",
                    variantId, productId);
            return true;

        } catch (WebClientResponseException.NotFound e) {
            log.warn("InventoryCheckService: product '{}' returned 404 from Printify — fail-open", productId);
            return true;
        } catch (Exception e) {
            log.error("InventoryCheckService: live stock check failed for variant '{}' / product '{}': {} — fail-open",
                    variantId, productId, e.getMessage());
            return true;
        }
    }
}

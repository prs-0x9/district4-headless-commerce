package com.district4.commerce.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * Handles syncing product catalog from Printify.
 * Calls GET /v1/shops/{shop_id}/products.json on the Printify API.
 */
@Service
public class PrintifySyncService {

    private static final String PRINTIFY_API_BASE = "https://api.printify.com";

    private final WebClient webClient;
    private final String apiToken;
    private final String shopId;

    public PrintifySyncService(
        WebClient.Builder webClientBuilder,
        @Value("${printify.api.token:}") String apiToken,
        @Value("${printify.shop.id:}") String shopId
    ) {
        this.webClient = webClientBuilder
            .baseUrl(PRINTIFY_API_BASE)
            .defaultHeader("Authorization", "Bearer " + apiToken)
            .build();
        this.apiToken = apiToken;
        this.shopId = shopId;
    }

    /**
     * Fetches all products from the Printify shop.
     * Endpoint: GET /v1/shops/{shop_id}/products.json
     *
     * @return raw JSON response from Printify as a String (to be parsed and mapped in a future task)
     */
    public String fetchShopProducts() {
        // TODO: Implement full sync — parse response into Product entities and persist to PostgreSQL
        if (shopId == null || shopId.isBlank()) {
            throw new IllegalStateException("PRINTIFY_SHOP_ID is not configured");
        }

        return webClient.get()
            .uri("/v1/shops/{shopId}/products.json", shopId)
            .retrieve()
            .bodyToMono(String.class)
            .block();
    }

    /**
     * Fetches a single product from Printify by its product ID.
     * Endpoint: GET /v1/shops/{shop_id}/products/{product_id}.json
     */
    public String fetchProductById(String productId) {
        // TODO: Map to internal Product model and upsert to DB
        return webClient.get()
            .uri("/v1/shops/{shopId}/products/{productId}.json", shopId, productId)
            .retrieve()
            .bodyToMono(String.class)
            .block();
    }
}

package com.district4.commerce.service;

import com.district4.commerce.dto.checkout.ShippingAddress;
import com.district4.commerce.dto.printify.*;
import com.district4.commerce.model.Product;
import com.district4.commerce.model.Variant;
import com.district4.commerce.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientException;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.util.retry.Retry;

import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;

import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PrintifySyncService {

    private static final Logger log = LoggerFactory.getLogger(PrintifySyncService.class);
    private static final String PRINTIFY_API_BASE = "https://api.printify.com";
    private static final int PAGE_SIZE = 10;

    private final WebClient webClient;
    private final ProductRepository productRepository;

    @Value("${printify.shop.id:}")
    private String configuredShopId;

    public PrintifySyncService(
            WebClient.Builder webClientBuilder,
            @Value("${printify.api.key:}") String apiKey,
            ProductRepository productRepository) {
        this.webClient = webClientBuilder
                .baseUrl(PRINTIFY_API_BASE)
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .build();
        this.productRepository = productRepository;
    }

    /**
     * Syncs all products from the given Printify shop into the local PostgreSQL database.
     * Paginates through all available pages and upserts each product and its variants.
     *
     * @param shopId Printify shop ID to sync from
     * @return total number of products synced
     */
    @Transactional
    public int syncProducts(String shopId) {
        if (shopId == null || shopId.isBlank()) {
            throw new IllegalStateException("shopId must not be blank");
        }

        int totalSynced = 0;
        int page = 1;
        int lastPage;

        log.info("Starting Printify sync for shop: {}", shopId);

        do {
            PrintifyProductPage pageResult = fetchPage(shopId, page);
            if (pageResult == null || pageResult.getData() == null || pageResult.getData().isEmpty()) {
                log.warn("Received empty or null page {} — stopping sync", page);
                break;
            }

            lastPage = pageResult.getLastPage();
            log.info("Processing page {}/{} ({} products)", page, lastPage, pageResult.getData().size());

            for (PrintifyProduct dto : pageResult.getData()) {
                try {
                    upsertProduct(dto);
                    totalSynced++;
                } catch (Exception e) {
                    log.error("Failed to persist product '{}' ({}): {}", dto.getTitle(), dto.getId(), e.getMessage());
                }
            }

            page++;

            // Be courteous to Printify's rate limits between pages
            if (page <= lastPage) {
                sleep(300);
            }

        } while (page <= lastPage);

        log.info("Printify sync complete. Total products synced: {}", totalSynced);
        return totalSynced;
    }

    /** Convenience overload that uses the configured shop ID from application.properties.
     *  If the configured value is blank or the placeholder {@code "1"}, the real shop ID
     *  is discovered automatically via {@code GET /v1/shops.json}. */
    @Transactional
    public int syncProducts() {
        return syncProducts(resolveShopId());
    }

    /**
     * Returns the first shop ID available on this Printify account.
     * Used when {@code printify.shop.id} is blank or set to the placeholder {@code "1"}.
     */
    private String resolveShopId() {
        if (configuredShopId != null && !configuredShopId.isBlank() && !configuredShopId.equals("1")) {
            return configuredShopId;
        }
        log.info("printify.shop.id='{}' looks like a placeholder — auto-discovering via GET /v1/shops.json",
                configuredShopId);
        try {
            com.fasterxml.jackson.databind.JsonNode[] shops = webClient.get()
                    .uri("/v1/shops.json")
                    .retrieve()
                    .bodyToMono(com.fasterxml.jackson.databind.JsonNode[].class)
                    .block();
            if (shops != null && shops.length > 0) {
                String discovered = shops[0].path("id").asText();
                log.info("Auto-discovered Printify shop ID: {} ('{}')",
                        discovered, shops[0].path("title").asText());
                return discovered;
            }
            log.error("GET /v1/shops.json returned an empty list — " +
                      "check that your Printify API key has 'shops.read' scope");
        } catch (Exception e) {
            log.error("Could not auto-discover Printify shop ID: {}", e.getMessage());
        }
        return configuredShopId;
    }

    /**
     * Creates a Printify order after a successful Stripe payment.
     * Called by {@link com.district4.commerce.controller.WebhookController} on
     * {@code payment_intent.succeeded} events.
     *
     * @param details Order details extracted from Stripe PaymentIntent metadata
     * @return Printify order ID
     */
    /**
     * Retries up to 3 times with exponential backoff (2 s → 4 s → 8 s, max 30 s) on
     * transient network or server errors. 4xx client errors (bad address, unknown
     * variant) are excluded from retries since they will not self-heal.
     */
    @Retryable(
            retryFor = WebClientException.class,
            noRetryFor = {
                    WebClientResponseException.BadRequest.class,
                    WebClientResponseException.UnprocessableEntity.class,
                    WebClientResponseException.NotFound.class
            },
            maxAttempts = 3,
            backoff = @Backoff(delay = 2_000, multiplier = 2.0, maxDelay = 30_000))
    public String createOrder(OrderDetails details) {
        String shopId = (details.getShopId() != null && !details.getShopId().isBlank())
                ? details.getShopId()
                : configuredShopId;

        if (shopId == null || shopId.isBlank()) {
            throw new IllegalStateException("No Printify shopId available for order creation");
        }

        PrintifyCreateOrderRequest request = buildOrderRequest(details, shopId);

        log.info("Creating Printify order for shop={} externalId={} items={}",
                shopId, request.getExternalId(), request.getLineItems().size());

        try {
            PrintifyOrderResponse response = webClient.post()
                    .uri("/v1/shops/{shopId}/orders.json", shopId)
                    .bodyValue(request)
                    .retrieve()
                    .onStatus(
                            status -> status.is4xxClientError(),
                            res -> {
                                log.error("Printify rejected order ({}): {}",
                                        res.statusCode(), res.bodyToMono(String.class).block());
                                return res.createException();
                            })
                    .bodyToMono(PrintifyOrderResponse.class)
                    .block();

            String orderId = response != null ? response.getId() : "unknown";
            log.info("Printify order created: orderId={}", orderId);
            return orderId;

        } catch (WebClientResponseException e) {
            log.error("Printify order creation failed: {} — {}", e.getStatusCode(), e.getResponseBodyAsString());
            // Re-throw original type so @Retryable's noRetryFor can distinguish 4xx from 5xx
            throw e;
        }
    }

    /** Called by Spring Retry when all attempts for createOrder are exhausted. */
    @Recover
    public String recoverCreateOrder(WebClientException ex, OrderDetails details) {
        log.error("CRITICAL: Printify order creation exhausted all retries for PaymentIntent {}. " +
                  "Manual fulfillment may be required. Last error: {}",
                  details.getStripePaymentIntentId(), ex.getMessage(), ex);
        throw new RuntimeException("Printify order creation failed after all retries", ex);
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private PrintifyProductPage fetchPage(String shopId, int page) {
        log.debug("Fetching Printify page {} for shop {}", page, shopId);
        try {
            return webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1/shops/{shopId}/products.json")
                            .queryParam("page", page)
                            .queryParam("limit", PAGE_SIZE)
                            .build(shopId))
                    .retrieve()
                    .onStatus(
                            status -> status.value() == 429,
                            response -> {
                                log.warn("Printify rate limit (429) on page {}, will retry", page);
                                return response.createException();
                            })
                    .bodyToMono(PrintifyProductPage.class)
                    .retryWhen(Retry.backoff(4, Duration.ofSeconds(5))
                            .filter(t -> t instanceof WebClientResponseException.TooManyRequests)
                            .doBeforeRetry(signal ->
                                    log.warn("Retry #{} after rate limit", signal.totalRetries() + 1)))
                    .block();
        } catch (WebClientResponseException e) {
            log.error("Printify API error on page {}: {} {}", page, e.getStatusCode(), e.getMessage());
            throw new RuntimeException("Printify API request failed on page " + page, e);
        }
    }

    private void upsertProduct(PrintifyProduct dto) {
        Product product = productRepository.findById(dto.getId())
                .orElseGet(() -> new Product(dto.getId(), "", "", 0, null));

        product.setTitle(dto.getTitle() != null ? dto.getTitle() : "");
        product.setDescription(dto.getDescription() != null ? dto.getDescription() : "");
        product.setImageUrl(resolveImageUrl(dto));
        product.setPrice(resolveMinPrice(dto));

        // Build option-value-id -> {optionName, valueTitle} lookup for resolving size/color
        Map<Integer, String[]> optionValueMap = buildOptionValueMap(dto);

        List<Variant> variants = new ArrayList<>();
        if (dto.getVariants() != null) {
            for (PrintifyVariant vDto : dto.getVariants()) {
                if (!vDto.isEnabled()) continue;

                String size = null;
                String color = null;

                if (vDto.getOptions() != null) {
                    for (Integer optionValueId : vDto.getOptions()) {
                        String[] nameAndTitle = optionValueMap.get(optionValueId);
                        if (nameAndTitle != null) {
                            String optionName = nameAndTitle[0].toLowerCase();
                            if (optionName.contains("size")) {
                                size = nameAndTitle[1];
                            } else if (optionName.contains("color") || optionName.contains("colour")) {
                                color = nameAndTitle[1];
                            }
                        }
                    }
                }

                Variant variant = new Variant(
                        String.valueOf(vDto.getId()),
                        product,
                        size,
                        color,
                        vDto.getSku()
                );
                variant.setAvailable(vDto.isAvailable());
                variants.add(variant);
            }
        }

        product.getVariants().clear();
        product.getVariants().addAll(variants);
        productRepository.save(product);
        log.debug("Upserted product '{}' with {} variants", product.getTitle(), variants.size());
    }

    private String resolveImageUrl(PrintifyProduct dto) {
        if (dto.getImages() == null || dto.getImages().isEmpty()) return null;
        return dto.getImages().stream()
                .filter(PrintifyImage::isDefault)
                .map(PrintifyImage::getSrc)
                .findFirst()
                .orElse(dto.getImages().get(0).getSrc());
    }

    private Integer resolveMinPrice(PrintifyProduct dto) {
        if (dto.getVariants() == null || dto.getVariants().isEmpty()) return 0;
        return dto.getVariants().stream()
                .filter(PrintifyVariant::isEnabled)
                .mapToInt(PrintifyVariant::getPrice)
                .min()
                .orElse(0);
    }

    private Map<Integer, String[]> buildOptionValueMap(PrintifyProduct dto) {
        Map<Integer, String[]> map = new HashMap<>();
        if (dto.getOptions() == null) return map;
        for (PrintifyOption option : dto.getOptions()) {
            if (option.getValues() == null) continue;
            for (PrintifyOptionValue value : option.getValues()) {
                map.put(value.getId(), new String[]{option.getName(), value.getTitle()});
            }
        }
        return map;
    }

    private PrintifyCreateOrderRequest buildOrderRequest(OrderDetails details, String shopId) {
        // Map line items — variantId is stored as String but Printify expects a long
        List<PrintifyLineItem> lineItems = details.getItems().stream()
                .map(item -> {
                    long variantId;
                    try {
                        variantId = Long.parseLong(item.getVariantId());
                    } catch (NumberFormatException e) {
                        throw new IllegalArgumentException("Invalid variantId: " + item.getVariantId(), e);
                    }
                    return new PrintifyLineItem(variantId, item.getQuantity());
                })
                .toList();

        PrintifyAddressTo addressTo = mapShippingAddress(details.getShippingAddress(), details.getEmail());

        PrintifyCreateOrderRequest req = new PrintifyCreateOrderRequest();
        req.setExternalId(details.getStripePaymentIntentId());
        req.setLabel("D4-" + (details.getStripePaymentIntentId() != null
                ? details.getStripePaymentIntentId().substring(Math.max(0, details.getStripePaymentIntentId().length() - 8))
                : "ORDER"));
        req.setLineItems(lineItems);
        req.setShippingMethod(1); // standard
        req.setAddressTo(addressTo);
        return req;
    }

    private PrintifyAddressTo mapShippingAddress(ShippingAddress addr, String email) {
        PrintifyAddressTo a = new PrintifyAddressTo();
        a.setEmail(email != null ? email : "");
        a.setPhone(addr != null && addr.getPhone() != null ? addr.getPhone() : "");
        a.setCountry(addr != null && addr.getCountry() != null ? addr.getCountry() : "US");
        a.setRegion(addr != null ? addr.getState() : "");
        a.setAddress1(addr != null ? addr.getLine1() : "");
        a.setAddress2(addr != null && addr.getLine2() != null ? addr.getLine2() : "");
        a.setCity(addr != null ? addr.getCity() : "");
        a.setZip(addr != null ? addr.getPostalCode() : "");

        // Split full name into first / last for Printify
        String fullName = addr != null && addr.getName() != null ? addr.getName().trim() : "";
        int spaceIdx = fullName.indexOf(' ');
        if (spaceIdx > 0) {
            a.setFirstName(fullName.substring(0, spaceIdx));
            a.setLastName(fullName.substring(spaceIdx + 1));
        } else {
            a.setFirstName(fullName);
            a.setLastName("");
        }
        return a;
    }

    private void sleep(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

package com.district4.commerce.service;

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
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.util.retry.Retry;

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

    /** Convenience overload that uses the configured shop ID from application.properties. */
    @Transactional
    public int syncProducts() {
        return syncProducts(configuredShopId);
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
                variants.add(variant);
            }
        }

        product.setVariants(variants);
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

    private void sleep(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

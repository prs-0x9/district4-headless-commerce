package com.district4.commerce.controller;

import com.district4.commerce.model.Product;
import com.district4.commerce.repository.ProductRepository;
import com.district4.commerce.service.PrintifySyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestMethod;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(
    origins = {"http://localhost:3000", "http://localhost:3001"},
    allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class ProductController {

    private static final Logger log = LoggerFactory.getLogger(ProductController.class);

    private final ProductRepository productRepository;
    private final PrintifySyncService printifySyncService;

    public ProductController(ProductRepository productRepository, PrintifySyncService printifySyncService) {
        this.productRepository = productRepository;
        this.printifySyncService = printifySyncService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllProducts() {
        List<Product> products = productRepository.findAll();
        return ResponseEntity.ok(Map.of(
                "products", products,
                "total", products.size()
        ));
    }

    /**
     * Active products for a seasonal batch.
     * GET /api/products/collection?type=BACK_TO_SCHOOL (also accepts "back-to-school" style slugs)
     */
    @GetMapping("/collection")
    public ResponseEntity<Map<String, Object>> getCollection(@RequestParam String type) {
        String collectionType = type.trim().toUpperCase().replace('-', '_');
        List<Product> products = productRepository.findByCollectionTypeAndActiveTrue(collectionType);
        return ResponseEntity.ok(Map.of(
                "products", products,
                "total", products.size()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Triggers a full sync from Printify for the given shop.
     * POST /api/products/sync?shopId=<id>  — uses the provided shopId
     * POST /api/products/sync              — falls back to printify.shop.id in application.properties
     */
    @PostMapping("/sync")
    public ResponseEntity<Map<String, Object>> sync(
            @RequestParam(required = false) String shopId) {
        try {
            int count = (shopId != null && !shopId.isBlank())
                    ? printifySyncService.syncProducts(shopId)
                    : printifySyncService.syncProducts();
            return ResponseEntity.ok(Map.of(
                    "status", "ok",
                    "synced", count
            ));
        } catch (Exception e) {
            log.error("Sync failed: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    "status", "error",
                    "message", e.getMessage()
            ));
        }
    }
}

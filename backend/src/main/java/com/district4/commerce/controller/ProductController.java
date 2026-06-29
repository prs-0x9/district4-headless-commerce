package com.district4.commerce.controller;

import com.district4.commerce.model.Product;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
public class ProductController {

    private static final List<Product> DUMMY_PRODUCTS = List.of(
        new Product(
            "d4-tee-001",
            "VOID DROP-SHOULDER TEE",
            "t-shirt",
            "Heavyweight 320gsm cotton. Drop-shoulder construction. Oversized silhouette. Garment dyed in pure void black.",
            new BigDecimal("85.00"),
            List.of("XS", "S", "M", "L", "XL", "XXL"),
            "void black",
            "printify-placeholder-001"
        ),
        new Product(
            "d4-tee-002",
            "CONCRETE DROP-SHOULDER TEE",
            "t-shirt",
            "Heavyweight 320gsm cotton. Drop-shoulder construction. Oversized silhouette. Washed in raw concrete grey.",
            new BigDecimal("85.00"),
            List.of("XS", "S", "M", "L", "XL", "XXL"),
            "concrete grey",
            "printify-placeholder-002"
        ),
        new Product(
            "d4-hood-001",
            "MONUMENT HOODIE",
            "hoodie",
            "500gsm fleece. Dropped shoulders, elongated hem, kangaroo pocket. Brushed interior. Void black.",
            new BigDecimal("165.00"),
            List.of("XS", "S", "M", "L", "XL", "XXL"),
            "void black",
            "printify-placeholder-003"
        ),
        new Product(
            "d4-hood-002",
            "MONUMENT HOODIE — ASH",
            "hoodie",
            "500gsm fleece. Dropped shoulders, elongated hem, kangaroo pocket. Brushed interior. Washed ash.",
            new BigDecimal("165.00"),
            List.of("XS", "S", "M", "L", "XL", "XXL"),
            "washed ash",
            "printify-placeholder-004"
        )
    );

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllProducts() {
        return ResponseEntity.ok(Map.of(
            "products", DUMMY_PRODUCTS,
            "total", DUMMY_PRODUCTS.size()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> getProductById(@PathVariable String id) {
        return DUMMY_PRODUCTS.stream()
            .filter(p -> p.getId().equals(id))
            .findFirst()
            .<ResponseEntity<Object>>map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}

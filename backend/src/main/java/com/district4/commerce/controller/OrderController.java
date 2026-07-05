package com.district4.commerce.controller;

import com.district4.commerce.model.Order;
import com.district4.commerce.model.OrderItem;
import com.district4.commerce.repository.OrderRepository;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderRepository orderRepository;

    public OrderController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    // ── GET /api/orders — admin: all orders ───────────────────────────────────
    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    // ── GET /api/orders/search?email= — customer lookup ───────────────────────
    @GetMapping("/search")
    public ResponseEntity<List<Order>> searchByEmail(@RequestParam String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email parameter is required");
        }
        return ResponseEntity.ok(orderRepository.findByEmailIgnoreCase(email.trim()));
    }

    // ── POST /api/orders — place order ────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody Order order) {
        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item");
        }

        // Link items to parent and compute server-side total
        double computedTotal = 0.0;
        for (OrderItem item : order.getItems()) {
            if (item.getPrice() == null || item.getQuantity() == null || item.getQuantity() < 1) {
                throw new IllegalArgumentException(
                    "Invalid item data for: " + item.getProductName());
            }
            item.setOrder(order);
            computedTotal += item.getPrice() * item.getQuantity();
        }
        computedTotal = Math.round(computedTotal * 100.0) / 100.0;

        // Guard: if client sent a total, it must match our computation (±1¢ tolerance)
        if (order.getTotalAmount() != null) {
            double clientTotal = Math.round(order.getTotalAmount() * 100.0) / 100.0;
            if (Math.abs(clientTotal - computedTotal) > 0.01) {
                throw new IllegalArgumentException(String.format(
                    "Total mismatch: client sent $%.2f but server computed $%.2f",
                    clientTotal, computedTotal));
            }
        }

        order.setTotalAmount(computedTotal);
        order.setOrderDate(LocalDateTime.now());

        Order saved = orderRepository.save(order);
        log.info("Order #{} placed — customer: {}, total: ${}", saved.getId(),
            saved.getCustomerName(), saved.getTotalAmount());

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ── PATCH /api/orders/{id}/status — toggle fulfillment state ─────────────
    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            throw new IllegalArgumentException("Status field is required");
        }

        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new NoSuchElementException("Order #" + id + " not found"));

        order.setStatus(newStatus.toUpperCase());
        Order saved = orderRepository.save(order);
        log.info("Order #{} status updated to {}", saved.getId(), saved.getStatus());

        return ResponseEntity.ok(saved);
    }
}

package com.district4.commerce.controller;

import com.district4.commerce.dto.order.OrderRequest;
import com.district4.commerce.model.Order;
import com.district4.commerce.repository.OrderRepository;
import com.district4.commerce.service.OrderService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;

/** Who may call each endpoint is decided in SecurityConfig. */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);
    private static final Set<String> STATUSES = Set.of("PENDING", "SHIPPED", "DELIVERED");

    private final OrderRepository orderRepository;
    private final OrderService orderService;

    public OrderController(OrderRepository orderRepository, OrderService orderService) {
        this.orderRepository = orderRepository;
        this.orderService = orderService;
    }

    /** Admin: every order. */
    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAllByOrderByOrderDateDesc());
    }

    /** Customer: only the signed-in account's orders. */
    @GetMapping("/mine")
    public ResponseEntity<List<Order>> getMyOrders(Authentication authentication) {
        return ResponseEntity.ok(
            orderRepository.findByAccountEmailOrderByOrderDateDesc(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(
            @Valid @RequestBody OrderRequest request, Authentication authentication) {
        Order saved = orderService.placeOrder(request, authentication.getName());
        log.info("Order #{} placed, total {} cents", saved.getId(), saved.getTotalCents());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /** Admin: move an order through fulfillment. */
    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            throw new IllegalArgumentException("Status field is required");
        }
        newStatus = newStatus.trim().toUpperCase();
        if (!STATUSES.contains(newStatus)) {
            throw new IllegalArgumentException("Status must be PENDING, SHIPPED or DELIVERED");
        }

        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new NoSuchElementException("Order #" + id + " not found"));

        order.setStatus(newStatus);
        Order saved = orderRepository.save(order);
        log.info("Order #{} status updated to {}", saved.getId(), saved.getStatus());

        return ResponseEntity.ok(saved);
    }
}

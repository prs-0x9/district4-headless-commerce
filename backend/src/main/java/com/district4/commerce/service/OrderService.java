package com.district4.commerce.service;

import com.district4.commerce.dto.order.OrderItemRequest;
import com.district4.commerce.dto.order.OrderRequest;
import com.district4.commerce.model.Order;
import com.district4.commerce.model.OrderItem;
import com.district4.commerce.model.Product;
import com.district4.commerce.repository.OrderRepository;
import com.district4.commerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Builds orders from catalog prices. All money is in whole cents. */
@Service
public class OrderService {

    // Keep in sync with frontend/lib/pricing.ts, which shows the same estimate before checkout.
    static final long FLAT_SHIPPING_CENTS = 799;
    static final long FREE_SHIPPING_THRESHOLD_CENTS = 10_000;
    static final long TAX_PERCENT = 8;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    /**
     * @param accountEmail the signed-in user, taken from the session and never from the request
     */
    @Transactional
    public Order placeOrder(OrderRequest request, String accountEmail) {
        Order order = new Order(
            accountEmail, request.customerName(), request.email(), request.shippingAddress());

        long subtotal = 0;
        for (OrderItemRequest line : request.items()) {
            Product product = productRepository.findById(line.productId())
                .filter(Product::isActive)
                .orElseThrow(() -> new IllegalArgumentException(
                    "Product is not available: " + line.productId()));

            order.addItem(new OrderItem(
                product.getId(), product.getTitle(), line.quantity(), product.getPrice()));
            subtotal += (long) product.getPrice() * line.quantity();
        }

        long shipping = subtotal >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
        long tax = (subtotal * TAX_PERCENT + 50) / 100; // rounds to the nearest cent
        order.setTotals(subtotal, shipping, tax);

        return orderRepository.save(order);
    }
}

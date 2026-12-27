package com.district4.commerce.service;

import com.district4.commerce.dto.order.OrderItemRequest;
import com.district4.commerce.dto.order.OrderRequest;
import com.district4.commerce.model.Order;
import com.district4.commerce.model.Product;
import com.district4.commerce.repository.OrderRepository;
import com.district4.commerce.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private ProductRepository productRepository;
    private OrderService service;

    @BeforeEach
    void setUp() {
        service = new OrderService(orderRepository, productRepository);
        lenient().when(orderRepository.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void usesCatalogPricesAndAddsShippingAndTax() {
        stock("notebook", 1800);
        stock("bottle", 3200);

        Order order = service.placeOrder(request(
            new OrderItemRequest("notebook", 2), new OrderItemRequest("bottle", 1)), "jane@example.com");

        assertThat(order.getSubtotalCents()).isEqualTo(6800);
        assertThat(order.getShippingCents()).isEqualTo(799);
        assertThat(order.getTaxCents()).isEqualTo(544);
        assertThat(order.getTotalCents()).isEqualTo(8143);
        assertThat(order.getItems()).hasSize(2).allSatisfy(item -> assertThat(item.getOrder()).isSameAs(order));
    }

    @Test
    void shippingIsFreeFromOneHundredDollars() {
        stock("exact", 10_000);
        stock("under", 9_999);

        assertThat(service.placeOrder(request(new OrderItemRequest("exact", 1)), "a@b.com").getShippingCents()).isZero();
        assertThat(service.placeOrder(request(new OrderItemRequest("under", 1)), "a@b.com").getShippingCents()).isEqualTo(799);
    }

    @Test
    void taxRoundsToTheNearestCent() {
        stock("a", 1807); // 144.56
        stock("b", 1803); // 144.24

        assertThat(service.placeOrder(request(new OrderItemRequest("a", 1)), "a@b.com").getTaxCents()).isEqualTo(145);
        assertThat(service.placeOrder(request(new OrderItemRequest("b", 1)), "a@b.com").getTaxCents()).isEqualTo(144);
    }

    @Test
    void rejectsUnknownAndInactiveProducts() {
        when(productRepository.findById("ghost")).thenReturn(Optional.empty());
        stock("retired", 500).setActive(false);

        for (String id : List.of("ghost", "retired")) {
            assertThatThrownBy(() -> service.placeOrder(request(new OrderItemRequest(id, 1)), "a@b.com"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining(id);
        }
        verifyNoInteractions(orderRepository);
    }

    private Product stock(String id, int priceCents) {
        Product product = new Product(id, "Product " + id, "", priceCents, null);
        when(productRepository.findById(id)).thenReturn(Optional.of(product));
        return product;
    }

    private static OrderRequest request(OrderItemRequest... items) {
        return new OrderRequest("Jane Smith", "contact@example.com", "123 Main St", List.of(items));
    }
}

package com.district4.commerce.controller;

import com.district4.commerce.model.Order;
import com.district4.commerce.repository.OrderRepository;
import com.district4.commerce.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** Status changes. Pricing is in OrderServiceTest, access rules in SecurityIntegrationTest. */
@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    @Mock private OrderRepository orderRepository;
    @Mock private OrderService orderService;
    private OrderController controller;

    @BeforeEach
    void setUp() {
        controller = new OrderController(orderRepository, orderService);
    }

    @Test
    void updateStatus_normalizesCaseAndSaves() {
        Order order = new Order("a@b.com", "Alice", "a@b.com", "1 St");
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        var response = controller.updateStatus(1L, Map.of("status", "shipped"));

        assertThat(response.getStatusCode().value()).isEqualTo(200);
        assertThat(order.getStatus()).isEqualTo("SHIPPED");
    }

    @Test
    void updateStatus_rejectsMissingAndUnknownValues() {
        assertThatThrownBy(() -> controller.updateStatus(1L, Map.of()))
            .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> controller.updateStatus(1L, Map.of("status", "FREE")))
            .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(orderRepository);
    }

    @Test
    void updateStatus_unknownOrder_throwsNotFound() {
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.updateStatus(999L, Map.of("status", "SHIPPED")))
            .isInstanceOf(NoSuchElementException.class)
            .hasMessageContaining("999");
    }
}

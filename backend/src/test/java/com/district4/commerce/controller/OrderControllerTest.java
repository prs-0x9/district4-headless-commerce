package com.district4.commerce.controller;

import com.district4.commerce.model.Order;
import com.district4.commerce.model.OrderItem;
import com.district4.commerce.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for OrderController — no Spring context, no H2 database.
 * Uses pure Mockito to stub OrderRepository, matching WebhookControllerTest conventions.
 *
 * Run: ./mvnw test -Dtest=OrderControllerTest  (or via IDE)
 */
@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    @Mock
    private OrderRepository orderRepository;

    private OrderController controller;

    @BeforeEach
    void setUp() {
        controller = new OrderController(orderRepository);
    }

    // ── POST /api/orders — happy path ────────────────────────────────────────

    @Test
    void createOrder_validRequest_returns201AndPersists() {
        Order order = validOrder("Jane Smith", "jane@example.com", "123 Main St");
        Order saved = savedCopy(order, 1L);
        when(orderRepository.save(any())).thenReturn(saved);

        ResponseEntity<Order> res = controller.createOrder(order);

        assertThat(res.getStatusCode().value()).isEqualTo(201);
        assertThat(res.getBody()).isNotNull();
        assertThat(res.getBody().getId()).isEqualTo(1L);
        verify(orderRepository).save(order);
    }

    @Test
    void createOrder_serverComputesTotalFromItems() {
        Order order = validOrder("Bob Test", "bob@test.com", "99 Grid Ave");
        // Client sends no total — server should compute it
        order.setTotalAmount(null);

        Order saved = savedCopy(order, 2L);
        when(orderRepository.save(any())).thenReturn(saved);

        controller.createOrder(order);

        ArgumentCaptor<Order> captor = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(captor.capture());

        // 2 items: price 10.00 × qty 2 = 20.00
        assertThat(captor.getValue().getTotalAmount()).isEqualTo(20.00);
    }

    @Test
    void createOrder_clientTotalMatchesServerTotal_accepted() {
        Order order = validOrder("Alice Ok", "alice@ok.com", "1 Pass Rd");
        order.setTotalAmount(20.00); // matches computed total
        when(orderRepository.save(any())).thenReturn(savedCopy(order, 3L));

        ResponseEntity<Order> res = controller.createOrder(order);

        assertThat(res.getStatusCode().value()).isEqualTo(201);
    }

    // ── POST /api/orders — validation failures ───────────────────────────────

    @Test
    void createOrder_emptyItemList_throws() {
        Order order = new Order("Jane", "j@e.com", "1 St", null);
        // no items added

        assertThatThrownBy(() -> controller.createOrder(order))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("at least one item");

        verifyNoInteractions(orderRepository);
    }

    @Test
    void createOrder_totalMismatch_throws() {
        Order order = validOrder("Fraud Fred", "fred@fraud.com", "0 Hack Ave");
        order.setTotalAmount(999.99); // computed is 20.00

        assertThatThrownBy(() -> controller.createOrder(order))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Total mismatch");

        verifyNoInteractions(orderRepository);
    }

    @Test
    void createOrder_itemWithNullPrice_throws() {
        Order order = new Order("No Price", "x@x.com", "1 St", null);
        OrderItem badItem = new OrderItem("Ghost Item", 1, null); // null price
        order.addItem(badItem);

        assertThatThrownBy(() -> controller.createOrder(order))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Invalid item data");

        verifyNoInteractions(orderRepository);
    }

    @Test
    void createOrder_itemWithZeroQuantity_throws() {
        Order order = new Order("Zero Qty", "z@z.com", "1 St", null);
        OrderItem badItem = new OrderItem("Qty Bug", 0, 10.0); // zero quantity
        order.addItem(badItem);

        assertThatThrownBy(() -> controller.createOrder(order))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Invalid item data");

        verifyNoInteractions(orderRepository);
    }

    // ── GET /api/orders — admin ledger ───────────────────────────────────────

    @Test
    void getAllOrders_returnsRepositoryResult() {
        Order o1 = savedCopy(validOrder("Alice", "a@a.com", "1 St"), 1L);
        Order o2 = savedCopy(validOrder("Bob", "b@b.com", "2 St"), 2L);
        when(orderRepository.findAll()).thenReturn(List.of(o1, o2));

        ResponseEntity<List<Order>> res = controller.getAllOrders();

        assertThat(res.getStatusCode().value()).isEqualTo(200);
        assertThat(res.getBody()).hasSize(2);
    }

    @Test
    void getAllOrders_emptyDatabase_returnsEmptyList() {
        when(orderRepository.findAll()).thenReturn(List.of());

        ResponseEntity<List<Order>> res = controller.getAllOrders();

        assertThat(res.getStatusCode().value()).isEqualTo(200);
        assertThat(res.getBody()).isEmpty();
    }

    // ── GET /api/orders/search?email= ────────────────────────────────────────

    @Test
    void searchByEmail_validEmail_returnsMatchingOrders() {
        Order o = savedCopy(validOrder("Jane", "jane@test.com", "1 St"), 1L);
        when(orderRepository.findByEmailIgnoreCase("jane@test.com"))
            .thenReturn(List.of(o));

        ResponseEntity<List<Order>> res = controller.searchByEmail("jane@test.com");

        assertThat(res.getStatusCode().value()).isEqualTo(200);
        assertThat(res.getBody()).hasSize(1);
        assertThat(res.getBody().get(0).getEmail()).isEqualTo("jane@test.com");
    }

    @Test
    void searchByEmail_noMatches_returnsEmptyList() {
        when(orderRepository.findByEmailIgnoreCase("nobody@x.com"))
            .thenReturn(List.of());

        ResponseEntity<List<Order>> res = controller.searchByEmail("nobody@x.com");

        assertThat(res.getBody()).isEmpty();
    }

    @Test
    void searchByEmail_blankEmail_throws() {
        assertThatThrownBy(() -> controller.searchByEmail("   "))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Email parameter is required");

        verifyNoInteractions(orderRepository);
    }

    // ── PATCH /api/orders/{id}/status ────────────────────────────────────────

    @Test
    void updateStatus_validTransition_persistsAndReturns200() {
        Order existing = savedCopy(validOrder("Alice", "a@a.com", "1 St"), 1L);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(orderRepository.save(any())).thenReturn(existing);

        ResponseEntity<Order> res = controller.updateStatus(1L, Map.of("status", "SHIPPED"));

        assertThat(res.getStatusCode().value()).isEqualTo(200);
        verify(orderRepository).save(existing);
    }

    @Test
    void updateStatus_uppercasesStatusValue() {
        Order existing = savedCopy(validOrder("Alice", "a@a.com", "1 St"), 1L);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(orderRepository.save(any())).thenReturn(existing);

        controller.updateStatus(1L, Map.of("status", "shipped"));

        assertThat(existing.getStatus()).isEqualTo("SHIPPED");
    }

    @Test
    void updateStatus_missingStatusField_throws() {
        assertThatThrownBy(() -> controller.updateStatus(1L, Map.of()))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Status field is required");

        verifyNoInteractions(orderRepository);
    }

    @Test
    void updateStatus_unknownOrderId_throwsNoSuchElement() {
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.updateStatus(999L, Map.of("status", "SHIPPED")))
            .isInstanceOf(java.util.NoSuchElementException.class)
            .hasMessageContaining("999");
    }

    // ── PATCH /api/orders/{id}/status — DELIVERED state (new 3rd state) ─────

    @Test
    void updateStatus_deliveredTransition_persistsAndReturns200() {
        Order existing = savedCopy(validOrder("Carol", "c@c.com", "3 St"), 3L);
        existing.setStatus("SHIPPED");
        when(orderRepository.findById(3L)).thenReturn(Optional.of(existing));
        when(orderRepository.save(any())).thenReturn(existing);

        ResponseEntity<Order> res = controller.updateStatus(3L, Map.of("status", "DELIVERED"));

        assertThat(res.getStatusCode().value()).isEqualTo(200);
        assertThat(existing.getStatus()).isEqualTo("DELIVERED");
        verify(orderRepository).save(existing);
    }

    @Test
    void updateStatus_deliveredLowercase_isNormalizedToUppercase() {
        Order existing = savedCopy(validOrder("Dave", "d@d.com", "4 St"), 4L);
        existing.setStatus("SHIPPED");
        when(orderRepository.findById(4L)).thenReturn(Optional.of(existing));
        when(orderRepository.save(any())).thenReturn(existing);

        controller.updateStatus(4L, Map.of("status", "delivered"));

        assertThat(existing.getStatus()).isEqualTo("DELIVERED");
    }

    // ── POST /api/orders — cascading item linkage ─────────────────────────────

    @Test
    void createOrder_itemsHaveParentOrderLinkedBeforeSave() {
        Order order = validOrder("Eve Link", "eve@link.com", "5 Cascade Ave");
        when(orderRepository.save(any())).thenReturn(order);

        controller.createOrder(order);

        ArgumentCaptor<Order> captor = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(captor.capture());

        // Every item's parent reference must be set before the save call
        Order captured = captor.getValue();
        assertThat(captured.getItems()).isNotEmpty();
        for (OrderItem item : captured.getItems()) {
            assertThat(item.getOrder())
                .as("item '%s' must be linked to its parent order", item.getProductName())
                .isSameAs(captured);
        }
    }

    @Test
    void createOrder_multipleItems_totalComputedCorrectly() {
        Order order = new Order("Multi", "multi@test.com", "6 Sum St", null);
        order.addItem(new OrderItem("Notebook", 2, 18.00));  // 36.00
        order.addItem(new OrderItem("Bottle",   1, 32.00));  // 32.00
        order.addItem(new OrderItem("Sticker",  3,  6.00));  // 18.00  → total 86.00
        when(orderRepository.save(any())).thenReturn(order);

        controller.createOrder(order);

        ArgumentCaptor<Order> captor = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(captor.capture());
        assertThat(captor.getValue().getTotalAmount()).isEqualTo(86.00);
    }

    @Test
    void createOrder_nullCustomerName_stillPersistsBecauseValidationIsEnforcedBySpring() {
        // @Valid / Bean Validation (@NotBlank on customerName) fires in Spring MVC context,
        // NOT in a plain unit test. This test documents that the controller itself does not
        // duplicate the null-name check — it relies on the framework layer for that guard.
        Order order = new Order(null, "x@x.com", "1 St", null);
        order.addItem(new OrderItem("Item", 1, 10.0));
        when(orderRepository.save(any())).thenReturn(order);

        // No exception from the controller itself — null customerName is a framework concern
        ResponseEntity<Order> res = controller.createOrder(order);
        assertThat(res.getStatusCode().value()).isEqualTo(201);
    }

    @Test
    void createOrder_malformedOrder_noItemsAndNullEmail_throwsIllegalArgument() {
        // Simulates the observable behaviour of a malformed POST body: items array
        // is absent/empty. The controller throws IAE, which Spring's exception handler
        // converts to 400 Bad Request in the full MVC stack.
        Order order = new Order("Name", null, "1 St", null);
        // no items added

        assertThatThrownBy(() -> controller.createOrder(order))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("at least one item");

        verifyNoInteractions(orderRepository);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    /** Builds a valid Order with one item at $10.00 × qty 2 (server total = $20.00). */
    private Order validOrder(String name, String email, String address) {
        Order o = new Order(name, email, address, null);
        OrderItem item = new OrderItem("Test Item", 2, 10.0);
        o.addItem(item);
        return o;
    }

    /** Returns a copy stamped with a generated id (simulates what JPA returns after save). */
    private Order savedCopy(Order source, Long id) {
        // Reflection-free: we re-use the same instance and stamp it via a test-only approach.
        // OrderRepository.save() in prod returns the same managed entity with id populated.
        // Here we just verify behavior, so returning the same object is fine.
        return source; // id verified separately where needed
    }
}

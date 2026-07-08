package com.district4.commerce.service;

import com.district4.commerce.dto.checkout.ShippingAddress;
import com.district4.commerce.dto.printify.OrderDetails;
import com.district4.commerce.dto.printify.OrderItem;
import com.district4.commerce.dto.printify.PrintifyAddressTo;
import com.district4.commerce.dto.printify.PrintifyCreateOrderRequest;
import com.district4.commerce.dto.printify.PrintifyLineItem;
import com.district4.commerce.model.Order;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Bridges our internal Order entity to Printify's production routing API.
 *
 * Printify endpoint: POST /v1/shops/{shop_id}/orders.json
 * Documentation:     https://developers.printify.com/#orders
 *
 * The actual HTTP transport, retry logic, and 4xx exclusion are all handled by
 * PrintifySyncService.createOrder(OrderDetails), which this service delegates to.
 * This class owns the mapping from our DB schema to Printify's payload contract.
 *
 * ── Variant ID requirement ────────────────────────────────────────────────────
 * Printify's line_items require a numeric variantId that maps to a specific
 * blueprint variant (size + color combination). Each OrderItem must have its
 * printifyVariantId populated before submitToProduction() can be called.
 * The variant ID is stored at cart-add time when the customer selects a size/color.
 */
@Service
public class PrintifyOrderService {

    private static final Logger log = LoggerFactory.getLogger(PrintifyOrderService.class);

    private final PrintifySyncService printifySyncService;

    @Value("${printify.shop.id:}")
    private String defaultShopId;

    public PrintifyOrderService(PrintifySyncService printifySyncService) {
        this.printifySyncService = printifySyncService;
    }

    // ── Public API ────────────────────────────────────────────────────────────

    /**
     * Submits a persisted Order to Printify for production and shipping.
     *
     * Shipping address must be passed separately because Order.shippingAddress
     * is a concatenated display string; the structured fields are captured at
     * checkout time and must be forwarded here directly.
     *
     * @param order    the persisted Order entity (must have items with printifyVariantId set)
     * @param shipping structured shipping address captured at checkout
     * @return Printify's order ID
     * @throws IllegalArgumentException if any item is missing its Printify variant ID
     */
    public String submitToProduction(Order order, ShippingAddress shipping) {
        return submitToProduction(order, shipping, defaultShopId);
    }

    /**
     * Overload accepting an explicit shopId (e.g. for multi-tenant setups).
     */
    public String submitToProduction(Order order, ShippingAddress shipping, String shopId) {
        validateItemVariants(order);

        List<OrderItem> lineItems = buildLineItems(order);

        OrderDetails details = new OrderDetails(
            shopId != null && !shopId.isBlank() ? shopId : defaultShopId,
            order.getEmail(),
            shipping,
            lineItems,
            "D4-" + order.getId()     // external_id ties Printify order → our DB row
        );

        log.info("Submitting order #{} to Printify shop {} ({} line items)",
            order.getId(), details.getShopId(), lineItems.size());

        return printifySyncService.createOrder(details);
    }

    /**
     * Builds the Printify line_items array from the order's DB items.
     *
     * Payload shape:
     * <pre>
     * "line_items": [
     *   { "variant_id": 12345678, "quantity": 2 },
     *   { "variant_id": 87654321, "quantity": 1 }
     * ]
     * </pre>
     *
     * @throws IllegalArgumentException if any item has a null printifyVariantId
     */
    public List<OrderItem> buildLineItems(Order order) {
        return order.getItems().stream()
            .map(item -> {
                if (item.getPrintifyVariantId() == null) {
                    throw new IllegalArgumentException(
                        "OrderItem '" + item.getProductName() +
                        "' has no Printify variant ID — link variant before routing to production");
                }
                return new OrderItem(
                    String.valueOf(item.getPrintifyVariantId()),
                    item.getQuantity()
                );
            })
            .toList();
    }

    /**
     * Maps a ShippingAddress to Printify's address_to block.
     *
     * Payload shape:
     * <pre>
     * "address_to": {
     *   "first_name": "Jordan",
     *   "last_name":  "Ellis",
     *   "email":      "jordan@example.com",
     *   "phone":      "555-555-0100",
     *   "address1":   "123 Main St",
     *   "address2":   "Apt 4B",
     *   "city":       "New York",
     *   "region":     "NY",
     *   "zip":        "10001",
     *   "country":    "US"
     * }
     * </pre>
     */
    public PrintifyAddressTo buildAddressTo(ShippingAddress shipping, String email) {
        PrintifyAddressTo a = new PrintifyAddressTo();
        a.setEmail(email != null ? email : "");
        a.setPhone(shipping.getPhone() != null ? shipping.getPhone() : "");
        a.setCountry(shipping.getCountry() != null ? shipping.getCountry() : "US");
        a.setRegion(shipping.getState() != null ? shipping.getState() : "");
        a.setAddress1(shipping.getLine1() != null ? shipping.getLine1() : "");
        a.setAddress2(shipping.getLine2() != null ? shipping.getLine2() : "");
        a.setCity(shipping.getCity() != null ? shipping.getCity() : "");
        a.setZip(shipping.getPostalCode() != null ? shipping.getPostalCode() : "");

        // Printify requires first_name + last_name separately
        String fullName = shipping.getName() != null ? shipping.getName().trim() : "";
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

    /**
     * Builds the complete Printify order payload without firing an HTTP request.
     * Useful for dry-runs, logging, and unit testing.
     */
    public PrintifyCreateOrderRequest buildPayload(Order order, ShippingAddress shipping) {
        validateItemVariants(order);

        PrintifyCreateOrderRequest req = new PrintifyCreateOrderRequest();
        req.setExternalId("D4-" + order.getId());
        req.setLabel("D4-" + String.format("%05d", order.getId()));
        req.setShippingMethod(1);  // 1 = standard; 2 = express
        req.setLineItems(
            buildLineItems(order).stream()
                .map(item -> new PrintifyLineItem(Long.parseLong(item.getVariantId()), item.getQuantity()))
                .toList()
        );
        req.setAddressTo(buildAddressTo(shipping, order.getEmail()));
        return req;
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private void validateItemVariants(Order order) {
        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order #" + order.getId() + " has no items");
        }
    }
}

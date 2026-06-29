package com.district4.commerce.dto.printify;

import com.district4.commerce.dto.checkout.ShippingAddress;

import java.util.List;

public class OrderDetails {
    private String shopId;
    private String email;
    private ShippingAddress shippingAddress;
    private List<OrderItem> items;
    private String stripePaymentIntentId;

    public OrderDetails() {}

    public OrderDetails(String shopId, String email, ShippingAddress shippingAddress,
                        List<OrderItem> items, String stripePaymentIntentId) {
        this.shopId = shopId;
        this.email = email;
        this.shippingAddress = shippingAddress;
        this.items = items;
        this.stripePaymentIntentId = stripePaymentIntentId;
    }

    public String getShopId() { return shopId; }
    public String getEmail() { return email; }
    public ShippingAddress getShippingAddress() { return shippingAddress; }
    public List<OrderItem> getItems() { return items; }
    public String getStripePaymentIntentId() { return stripePaymentIntentId; }

    public void setShopId(String shopId) { this.shopId = shopId; }
    public void setEmail(String email) { this.email = email; }
    public void setShippingAddress(ShippingAddress shippingAddress) { this.shippingAddress = shippingAddress; }
    public void setItems(List<OrderItem> items) { this.items = items; }
    public void setStripePaymentIntentId(String stripePaymentIntentId) { this.stripePaymentIntentId = stripePaymentIntentId; }
}

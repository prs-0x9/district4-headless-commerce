package com.district4.commerce.dto.checkout;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CheckoutRequest {
    private List<@NotNull @Valid CheckoutItem> items;
    private String email;
    private ShippingAddress shippingAddress;
    private String shopId;

    public List<CheckoutItem> getItems() { return items; }
    public String getEmail() { return email; }
    public ShippingAddress getShippingAddress() { return shippingAddress; }
    public String getShopId() { return shopId; }

    public void setItems(List<CheckoutItem> items) { this.items = items; }
    public void setEmail(String email) { this.email = email; }
    public void setShippingAddress(ShippingAddress shippingAddress) { this.shippingAddress = shippingAddress; }
    public void setShopId(String shopId) { this.shopId = shopId; }
}

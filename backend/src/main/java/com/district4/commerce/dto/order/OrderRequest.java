package com.district4.commerce.dto.order;

import java.util.List;

public class OrderRequest {
    private String customerName;
    private String email;
    private String shippingAddress;
    private List<OrderItemRequest> items;

    public String getCustomerName() { return customerName; }
    public String getEmail() { return email; }
    public String getShippingAddress() { return shippingAddress; }
    public List<OrderItemRequest> getItems() { return items; }

    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public void setEmail(String email) { this.email = email; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
    public void setItems(List<OrderItemRequest> items) { this.items = items; }
}

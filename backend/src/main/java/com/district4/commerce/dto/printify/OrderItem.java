package com.district4.commerce.dto.printify;

public class OrderItem {
    private String variantId;
    private int quantity;

    public OrderItem() {}

    public OrderItem(String variantId, int quantity) {
        this.variantId = variantId;
        this.quantity = quantity;
    }

    public String getVariantId() { return variantId; }
    public int getQuantity() { return quantity; }
    public void setVariantId(String variantId) { this.variantId = variantId; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}

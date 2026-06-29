package com.district4.commerce.dto.checkout;

public class CheckoutItem {
    private String productId;
    private String variantId;
    private int quantity;

    public String getProductId() { return productId; }
    public String getVariantId() { return variantId; }
    public int getQuantity() { return quantity; }
    public void setProductId(String productId) { this.productId = productId; }
    public void setVariantId(String variantId) { this.variantId = variantId; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}

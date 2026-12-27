package com.district4.commerce.dto.checkout;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class CheckoutItem {
    @NotBlank
    private String productId;

    @NotBlank
    private String variantId;

    @Min(1) @Max(99)
    private int quantity;

    public String getProductId() { return productId; }
    public String getVariantId() { return variantId; }
    public int getQuantity() { return quantity; }
    public void setProductId(String productId) { this.productId = productId; }
    public void setVariantId(String variantId) { this.variantId = variantId; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}

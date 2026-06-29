package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonProperty;

public class PrintifyLineItem {

    @JsonProperty("variant_id")
    private long variantId;

    private int quantity;

    public PrintifyLineItem() {}

    public PrintifyLineItem(long variantId, int quantity) {
        this.variantId = variantId;
        this.quantity = quantity;
    }

    public long getVariantId() { return variantId; }
    public int getQuantity() { return quantity; }
    public void setVariantId(long variantId) { this.variantId = variantId; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}

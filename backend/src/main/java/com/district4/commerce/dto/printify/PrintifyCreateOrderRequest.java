package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public class PrintifyCreateOrderRequest {

    @JsonProperty("external_id")
    private String externalId;

    private String label;

    @JsonProperty("line_items")
    private List<PrintifyLineItem> lineItems;

    @JsonProperty("shipping_method")
    private int shippingMethod;

    @JsonProperty("address_to")
    private PrintifyAddressTo addressTo;

    public String getExternalId() { return externalId; }
    public String getLabel() { return label; }
    public List<PrintifyLineItem> getLineItems() { return lineItems; }
    public int getShippingMethod() { return shippingMethod; }
    public PrintifyAddressTo getAddressTo() { return addressTo; }

    public void setExternalId(String externalId) { this.externalId = externalId; }
    public void setLabel(String label) { this.label = label; }
    public void setLineItems(List<PrintifyLineItem> lineItems) { this.lineItems = lineItems; }
    public void setShippingMethod(int shippingMethod) { this.shippingMethod = shippingMethod; }
    public void setAddressTo(PrintifyAddressTo addressTo) { this.addressTo = addressTo; }
}

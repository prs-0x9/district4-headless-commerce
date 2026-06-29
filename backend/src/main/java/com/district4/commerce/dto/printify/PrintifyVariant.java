package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyVariant {

    private long id;
    private int price;
    private String sku;

    @JsonProperty("is_enabled")
    private boolean enabled;

    /** List of option-value IDs selected for this variant (e.g. [colorId, sizeId]). */
    private List<Integer> options;

    public long getId() { return id; }
    public int getPrice() { return price; }
    public String getSku() { return sku; }
    public boolean isEnabled() { return enabled; }
    public List<Integer> getOptions() { return options; }
}

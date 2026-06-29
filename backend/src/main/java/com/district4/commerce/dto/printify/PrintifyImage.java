package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyImage {

    private String src;

    @JsonProperty("is_default")
    private boolean isDefault;

    public String getSrc() { return src; }
    public boolean isDefault() { return isDefault; }
}

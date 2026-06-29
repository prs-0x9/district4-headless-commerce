package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyOrderResponse {
    private String id;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
}

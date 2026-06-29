package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyOption {

    private String name;
    private List<PrintifyOptionValue> values;

    public String getName() { return name; }
    public List<PrintifyOptionValue> getValues() { return values; }
}

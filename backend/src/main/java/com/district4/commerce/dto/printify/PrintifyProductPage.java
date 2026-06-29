package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyProductPage {

    @JsonProperty("current_page")
    private int currentPage;

    @JsonProperty("last_page")
    private int lastPage;

    private List<PrintifyProduct> data;

    public int getCurrentPage() { return currentPage; }
    public int getLastPage() { return lastPage; }
    public List<PrintifyProduct> getData() { return data; }
}

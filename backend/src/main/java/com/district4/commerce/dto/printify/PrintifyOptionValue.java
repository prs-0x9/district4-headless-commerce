package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyOptionValue {

    private int id;
    private String title;

    public int getId() { return id; }
    public String getTitle() { return title; }
}

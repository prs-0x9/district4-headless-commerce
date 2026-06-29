package com.district4.commerce.dto.printify;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PrintifyProduct {

    private String id;
    private String title;
    private String description;
    private List<PrintifyImage> images;
    private List<PrintifyVariant> variants;
    private List<PrintifyOption> options;

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public List<PrintifyImage> getImages() { return images; }
    public List<PrintifyVariant> getVariants() { return variants; }
    public List<PrintifyOption> getOptions() { return options; }
}

package com.district4.commerce.model;

import java.math.BigDecimal;
import java.util.List;

public class Product {
    private String id;
    private String name;
    private String category;
    private String description;
    private BigDecimal price;
    private List<String> sizes;
    private String color;
    private String printifyProductId;

    public Product(String id, String name, String category, String description,
                   BigDecimal price, List<String> sizes, String color, String printifyProductId) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.description = description;
        this.price = price;
        this.sizes = sizes;
        this.color = color;
        this.printifyProductId = printifyProductId;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public List<String> getSizes() { return sizes; }
    public String getColor() { return color; }
    public String getPrintifyProductId() { return printifyProductId; }
}

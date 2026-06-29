package com.district4.commerce.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "variants")
public class Variant {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonBackReference
    private Product product;

    private String size;
    private String color;
    private String sku;

    protected Variant() {}

    public Variant(String id, Product product, String size, String color, String sku) {
        this.id = id;
        this.product = product;
        this.size = size;
        this.color = color;
        this.sku = sku;
    }

    public String getId() { return id; }
    public Product getProduct() { return product; }
    public String getSize() { return size; }
    public String getColor() { return color; }
    public String getSku() { return sku; }

    public void setProduct(Product product) { this.product = product; }
    public void setSize(String size) { this.size = size; }
    public void setColor(String color) { this.color = color; }
    public void setSku(String sku) { this.sku = sku; }

    @JsonProperty("productId")
    public String getProductId() {
        return product != null ? product.getId() : null;
    }
}

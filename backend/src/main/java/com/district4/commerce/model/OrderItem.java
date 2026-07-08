package com.district4.commerce.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonBackReference
    private Order order;

    @Column(nullable = false)
    private String productName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double price;

    protected OrderItem() {}

    public OrderItem(String productName, Integer quantity, Double price) {
        this.productName = productName;
        this.quantity = quantity;
        this.price = price;
    }

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public String getProductName() { return productName; }
    public Integer getQuantity() { return quantity; }
    public Double getPrice() { return price; }

    // Printify blueprint variant ID — populated when the product variant is linked.
    // Null for orders placed before Printify integration or for non-Printify products.
    @Column(name = "printify_variant_id")
    private Long printifyVariantId;

    public void setOrder(Order order) { this.order = order; }
    public void setProductName(String productName) { this.productName = productName; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public void setPrice(Double price) { this.price = price; }
    public void setPrintifyVariantId(Long printifyVariantId) { this.printifyVariantId = printifyVariantId; }

    public Long getPrintifyVariantId() { return printifyVariantId; }
}

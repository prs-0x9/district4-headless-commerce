package com.district4.commerce.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

/** One line of an order. Copies the title and price so later catalog changes don't rewrite history. */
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
    private String productId;

    @Column(nullable = false, length = 512)
    private String productName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Integer unitPriceCents;

    /** Printify variant to produce. Null until a product variant is linked. */
    @Column(name = "printify_variant_id")
    private Long printifyVariantId;

    protected OrderItem() {}

    public OrderItem(String productId, String productName, Integer quantity, Integer unitPriceCents) {
        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.unitPriceCents = unitPriceCents;
    }

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public String getProductId() { return productId; }
    public String getProductName() { return productName; }
    public Integer getQuantity() { return quantity; }
    public Integer getUnitPriceCents() { return unitPriceCents; }
    public Long getPrintifyVariantId() { return printifyVariantId; }

    public void setOrder(Order order) { this.order = order; }
    public void setPrintifyVariantId(Long printifyVariantId) { this.printifyVariantId = printifyVariantId; }
}

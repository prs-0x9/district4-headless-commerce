package com.district4.commerce.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The account that placed the order. Decides who can see it. */
    @Column(nullable = false)
    private String accountEmail;

    @Column(nullable = false)
    private String customerName;

    /** Contact address typed at checkout. May differ from the account. */
    @Column(nullable = false)
    private String email;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String shippingAddress;

    @Column(nullable = false)
    private long subtotalCents;

    @Column(nullable = false)
    private long shippingCents;

    @Column(nullable = false)
    private long taxCents;

    @Column(nullable = false)
    private long totalCents;

    @Column(nullable = false)
    private LocalDateTime orderDate;

    @Column(nullable = false)
    private String status = "PENDING";

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonManagedReference
    private List<OrderItem> items = new ArrayList<>();

    protected Order() {}

    public Order(String accountEmail, String customerName, String email, String shippingAddress) {
        this.accountEmail = accountEmail;
        this.customerName = customerName;
        this.email = email;
        this.shippingAddress = shippingAddress;
        this.orderDate = LocalDateTime.now();
    }

    public void addItem(OrderItem item) {
        items.add(item);
        item.setOrder(this);
    }

    /** Sets every amount together, so the total can't drift from its parts. */
    public void setTotals(long subtotalCents, long shippingCents, long taxCents) {
        this.subtotalCents = subtotalCents;
        this.shippingCents = shippingCents;
        this.taxCents = taxCents;
        this.totalCents = subtotalCents + shippingCents + taxCents;
    }

    public Long getId() { return id; }
    public String getAccountEmail() { return accountEmail; }
    public String getCustomerName() { return customerName; }
    public String getEmail() { return email; }
    public String getShippingAddress() { return shippingAddress; }
    public long getSubtotalCents() { return subtotalCents; }
    public long getShippingCents() { return shippingCents; }
    public long getTaxCents() { return taxCents; }
    public long getTotalCents() { return totalCents; }
    public LocalDateTime getOrderDate() { return orderDate; }
    public String getStatus() { return status; }
    public List<OrderItem> getItems() { return items; }

    public void setStatus(String status) { this.status = status; }
}

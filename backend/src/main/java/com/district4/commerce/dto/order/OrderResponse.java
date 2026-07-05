package com.district4.commerce.dto.order;

public class OrderResponse {
    private final Long orderId;
    private final String trackingNumber;
    private final Double totalAmount;
    private final String status;
    private final String orderDate;

    public OrderResponse(Long orderId, String trackingNumber, Double totalAmount,
                         String status, String orderDate) {
        this.orderId = orderId;
        this.trackingNumber = trackingNumber;
        this.totalAmount = totalAmount;
        this.status = status;
        this.orderDate = orderDate;
    }

    public Long getOrderId() { return orderId; }
    public String getTrackingNumber() { return trackingNumber; }
    public Double getTotalAmount() { return totalAmount; }
    public String getStatus() { return status; }
    public String getOrderDate() { return orderDate; }
}

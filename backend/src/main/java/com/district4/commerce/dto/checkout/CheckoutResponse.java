package com.district4.commerce.dto.checkout;

public class CheckoutResponse {
    private final String clientSecret;
    private final String paymentIntentId;

    public CheckoutResponse(String clientSecret, String paymentIntentId) {
        this.clientSecret = clientSecret;
        this.paymentIntentId = paymentIntentId;
    }

    public String getClientSecret() { return clientSecret; }
    public String getPaymentIntentId() { return paymentIntentId; }
}

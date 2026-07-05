package com.district4.commerce.dto.checkout;

public class CheckoutSessionResponse {
    private final String url;

    public CheckoutSessionResponse(String url) {
        this.url = url;
    }

    public String getUrl() {
        return url;
    }
}

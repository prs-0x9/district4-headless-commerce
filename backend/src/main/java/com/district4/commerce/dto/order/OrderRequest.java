package com.district4.commerce.dto.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record OrderRequest(
    @NotBlank @Size(max = 255) String customerName,
    @NotBlank @Email @Size(max = 255) String email,
    @NotBlank @Size(max = 1000) String shippingAddress,
    @NotEmpty @Size(max = 50) List<@NotNull @Valid OrderItemRequest> items
) {}

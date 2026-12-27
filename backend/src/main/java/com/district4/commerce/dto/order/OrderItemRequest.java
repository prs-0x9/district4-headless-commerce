package com.district4.commerce.dto.order;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** What the customer wants. Deliberately has no price: the server looks that up. */
public record OrderItemRequest(
    @NotBlank String productId,
    @NotNull @Min(1) @Max(99) Integer quantity
) {}

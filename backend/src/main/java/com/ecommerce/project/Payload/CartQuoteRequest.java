package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartQuoteRequest {
    @NotEmpty(message = "Cart is empty")
    private List<@Valid CartLineDTO> items;
}

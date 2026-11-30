package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartLineDTO {
    @NotBlank
    private String productId;
    @NotNull @Min(1) @Max(500)
    private Integer quantity;
}

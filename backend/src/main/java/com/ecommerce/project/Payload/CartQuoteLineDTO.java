package com.ecommerce.project.Payload;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartQuoteLineDTO {
    private String productId;
    private String name;
    private String imageUrl;
    private Double unitPrice;
    private Double mrp;
    private Integer quantity;
    private Integer minOrderQty;
    private Integer stock;
    private Double lineTotal;
    /** null when OK, otherwise why this line cannot be ordered as-is */
    private String problem;
}

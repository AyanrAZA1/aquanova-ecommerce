package com.ecommerce.project.Payload;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartQuoteResponce {
    private List<CartQuoteLineDTO> lines;
    private String priceType;
    private Integer totalQuantity;
    private Double subtotal;
    private Double savings;
    private Double deliveryFee;
    private Double totalAmount;
    private boolean orderable;
}

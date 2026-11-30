package com.ecommerce.project.Model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Embedded inside an order. Price is a snapshot taken by the server at checkout. */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {
    private String productId;
    private String name;
    private String imageUrl;
    private String category;
    private Double unitPrice;
    private Double mrp;
    private Integer quantity;
    private Double lineTotal;
}

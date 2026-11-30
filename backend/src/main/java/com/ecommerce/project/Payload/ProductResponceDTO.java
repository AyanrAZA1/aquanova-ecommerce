package com.ecommerce.project.Payload;

import java.util.List;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponceDTO {
    private String productId;
    private String name;
    private String category;
    private String brand;
    private String shortDescription;
    private String description;
    private List<String> features;
    private Map<String, String> specs;
    private Double mrp;
    /** The price THIS caller pays: dealer price for approved dealers, retail price for everyone else. */
    private Double price;
    /** Only filled for dealers, so they can see their margin against retail. */
    private Double retailPrice;
    /** RETAIL or WHOLESALE */
    private String priceType;
    private Integer discountPercent;
    private Integer minOrderQty;
    private Integer stock;
    private boolean inStock;
    private String imageUrl;
    private List<String> images;
    private Double rating;
    private Integer reviewCount;
    private Integer warrantyMonths;
    private List<String> tags;
}

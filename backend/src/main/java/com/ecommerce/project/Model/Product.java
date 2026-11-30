package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Firestore: products/{productId} e.g. products/WP001 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {
    @DocumentId
    private String productId;
    private String name;
    /** category document id, e.g. "ro-purifiers" */
    private String category;
    private String brand;
    private String shortDescription;
    private String description;
    private List<String> features = new ArrayList<>();
    private Map<String, String> specs = new HashMap<>();
    private Double mrp;
    private Double retailPrice;
    /** Wholesale price. Never sent to customers. */
    private Double dealerPrice;
    /** Minimum quantity per line for wholesale orders. */
    private Integer dealerMinQty;
    private Integer stock;
    private String imageUrl;
    private List<String> images = new ArrayList<>();
    private Double rating;
    private Integer reviewCount;
    private Integer warrantyMonths;
    private List<String> tags = new ArrayList<>();
    private boolean active = true;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}

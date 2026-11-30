package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import java.util.List;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductRequestDTO {
    /** Optional on create (auto-generated), ignored on update. */
    private String productId;
    @NotBlank @Size(min = 3, message = "Product name must contain at least 3 characters")
    private String name;
    @NotBlank
    private String category;
    private String brand;
    private String shortDescription;
    @NotBlank @Size(min = 6, message = "Product description must contain at least 6 characters")
    private String description;
    private List<String> features;
    private Map<String, String> specs;
    @NotNull @Positive
    private Double mrp;
    @NotNull @Positive
    private Double retailPrice;
    @NotNull @Positive
    private Double dealerPrice;
    @Min(1)
    private Integer dealerMinQty;
    @NotNull @Min(0)
    private Integer stock;
    private String imageUrl;
    private List<String> images;
    private Integer warrantyMonths;
    private List<String> tags;
    private Boolean active;
}

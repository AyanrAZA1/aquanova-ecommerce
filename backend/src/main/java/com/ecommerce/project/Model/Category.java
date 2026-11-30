package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Firestore: categories/{slug} */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {
    @DocumentId
    private String id;
    private String name;
    private String description;
    private String imageUrl;
    private Integer sortOrder;
}

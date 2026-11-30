package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Firestore: dealerApplications/{autoId} */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealerApplication {
    @DocumentId
    private String applicationId;
    private String userId;
    private String name;
    private String email;
    private String phone;
    private String businessName;
    private String gstNumber;
    private String city;
    private String businessAddress;
    private String yearsInBusiness;
    private String message;
    /** PENDING, APPROVED, REJECTED */
    private String status;
    private String adminNote;
    private Timestamp createdAt;
    private Timestamp reviewedAt;
}

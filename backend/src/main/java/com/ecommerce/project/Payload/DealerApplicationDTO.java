package com.ecommerce.project.Payload;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealerApplicationDTO {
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
    private String status;
    private String adminNote;
    private String createdAt;
    private String reviewedAt;
}

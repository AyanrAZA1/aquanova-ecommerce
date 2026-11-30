package com.ecommerce.project.Payload;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private String uid;
    private String name;
    private String email;
    private String phone;
    private String role;
    private String dealerStatus;
    private String businessName;
    private String photoUrl;
    private String referralCode;
    private String createdAt;
    private boolean registered;
}

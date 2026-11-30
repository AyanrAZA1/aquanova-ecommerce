package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/** Firestore: users/{uid}. Document id = Firebase Auth uid. */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @DocumentId
    private String uid;
    private String name;
    private String email;
    private String phone;
    private String role = AppRole.CUSTOMER.name();
    /** NONE, PENDING, APPROVED, REJECTED */
    private String dealerStatus = "NONE";
    private String businessName;
    private String photoUrl;
    private String referralCode;
    /** referral code of the user who invited this user (referral programme) */
    private String referredBy;
    private List<String> fcmTokens = new ArrayList<>();
    private Timestamp createdAt;
    private Timestamp updatedAt;
}

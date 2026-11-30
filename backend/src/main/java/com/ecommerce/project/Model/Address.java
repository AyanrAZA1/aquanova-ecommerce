package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Firestore: addresses/{id}. Also embedded as a snapshot inside orders and bookings. */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Address {
    /** Stored as a normal field (not @DocumentId) because addresses are also embedded in orders/bookings. */
    private String addressId;
    private String userId;
    /** Home / Work / Shop ... */
    private String label;
    private String fullName;
    private String phone;
    private String line1;
    private String line2;
    private String landmark;
    private String city;
    private String state;
    private String pincode;
    private Double latitude;
    private Double longitude;
    private boolean defaultAddress;
    private Timestamp createdAt;
}

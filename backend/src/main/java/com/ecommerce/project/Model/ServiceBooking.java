package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/** Firestore: serviceBookings/{autoId} */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceBooking {
    @DocumentId
    private String bookingId;
    private String ticketNumber;
    private String userId;
    private String userName;
    private String userEmail;
    private String phone;
    /** INSTALLATION, REPAIR, FILTER_CHANGE, AMC, DEMO */
    private String serviceType;
    private String productName;
    private String issueDescription;
    /** yyyy-MM-dd */
    private String preferredDate;
    private String timeSlot;
    private Address address;
    /** REQUESTED, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED */
    private String status;
    private String technicianName;
    private String technicianPhone;
    private String adminNote;
    private List<StatusEvent> statusHistory = new ArrayList<>();
    private Timestamp createdAt;
    private Timestamp updatedAt;
}

package com.ecommerce.project.Payload;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceBookingDTO {
    private String bookingId;
    private String ticketNumber;
    private String userId;
    private String userName;
    private String userEmail;
    private String phone;
    private String serviceType;
    private String productName;
    private String issueDescription;
    private String preferredDate;
    private String timeSlot;
    private AddressDTO address;
    private String status;
    private String technicianName;
    private String technicianPhone;
    private String adminNote;
    private List<StatusEventDTO> statusHistory;
    private String createdAt;
    private String updatedAt;
}

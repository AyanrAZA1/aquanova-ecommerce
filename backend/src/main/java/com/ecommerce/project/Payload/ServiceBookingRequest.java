package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceBookingRequest {
    @NotBlank @Pattern(regexp = "INSTALLATION|REPAIR|FILTER_CHANGE|AMC|DEMO", message = "Invalid service type")
    private String serviceType;
    @NotBlank
    private String productName;
    @Size(max = 500)
    private String issueDescription;
    @NotBlank @Pattern(regexp = "^\\d{4}-\\d{2}-\\d{2}$", message = "Date must be yyyy-MM-dd")
    private String preferredDate;
    @NotBlank
    private String timeSlot;
    @NotBlank(message = "Please select an address")
    private String addressId;
}

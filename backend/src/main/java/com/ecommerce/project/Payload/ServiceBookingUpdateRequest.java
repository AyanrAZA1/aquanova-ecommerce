package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceBookingUpdateRequest {
    @NotBlank @Pattern(regexp = "REQUESTED|ASSIGNED|IN_PROGRESS|COMPLETED|CANCELLED", message = "Invalid status")
    private String status;
    private String technicianName;
    private String technicianPhone;
    @Size(max = 300)
    private String adminNote;
}

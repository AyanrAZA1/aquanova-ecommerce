package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealerApplicationRequest {
    @NotBlank @Size(min = 2, max = 100)
    private String businessName;
    @Pattern(regexp = "^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$", message = "Enter a valid GSTIN or leave it empty")
    private String gstNumber;
    @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit mobile number")
    private String phone;
    @NotBlank
    private String city;
    @NotBlank @Size(min = 5)
    private String businessAddress;
    private String yearsInBusiness;
    @Size(max = 500)
    private String message;
}

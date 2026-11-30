package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressRequestDTO {
    @NotBlank
    private String label;
    @NotBlank @Size(min = 2)
    private String fullName;
    @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit mobile number")
    private String phone;
    @NotBlank @Size(min = 3)
    private String line1;
    private String line2;
    private String landmark;
    @NotBlank
    private String city;
    @NotBlank
    private String state;
    @NotBlank @Pattern(regexp = "^[1-9][0-9]{5}$", message = "Enter a valid 6-digit pincode")
    private String pincode;
    private Double latitude;
    private Double longitude;
    private boolean defaultAddress;
}

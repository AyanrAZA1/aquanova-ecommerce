package com.ecommerce.project.Payload;

import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequestDTO {
    @NotEmpty(message = "Cart is empty")
    private List<@Valid CartLineDTO> items;
    @NotBlank(message = "Please select a delivery address")
    private String addressId;
    @NotBlank @Pattern(regexp = "COD|RAZORPAY", message = "Payment method must be COD or RAZORPAY")
    private String paymentMethod;
    @Size(max = 300)
    private String notes;
}

package com.ecommerce.project.Payload;

import com.ecommerce.project.Model.OrderItem;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponceDTO {
    private String orderId;
    private String orderNumber;
    private String userId;
    private String userName;
    private String userEmail;
    private String userPhone;
    private String orderType;
    private String businessName;
    private List<OrderItem> items;
    private Integer totalQuantity;
    private AddressDTO address;
    private Double subtotal;
    private Double savings;
    private Double deliveryFee;
    private Double totalAmount;
    private String paymentMethod;
    private String paymentStatus;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String status;
    private List<StatusEventDTO> statusHistory;
    private String notes;
    private String createdAt;
    private String updatedAt;
}

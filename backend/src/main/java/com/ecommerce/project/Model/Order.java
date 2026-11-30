package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/** Firestore: orders/{autoId} */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    @DocumentId
    private String orderId;
    private String orderNumber;
    private String userId;
    private String userName;
    private String userEmail;
    private String userPhone;
    /** RETAIL (customer) or WHOLESALE (dealer) */
    private String orderType;
    private String businessName;
    private List<OrderItem> items = new ArrayList<>();
    private Integer totalQuantity;
    private Address address;
    private Double subtotal;
    private Double savings;
    private Double deliveryFee;
    private Double totalAmount;
    /** COD or RAZORPAY */
    private String paymentMethod;
    /** PENDING, PAID, COD_PENDING, FAILED, REFUND_PENDING */
    private String paymentStatus;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String status;
    private List<StatusEvent> statusHistory = new ArrayList<>();
    /** true once stock has been deducted, so cancellation can restock exactly once */
    private boolean stockDeducted;
    private String notes;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}

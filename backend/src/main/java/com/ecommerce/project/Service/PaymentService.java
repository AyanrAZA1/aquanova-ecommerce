package com.ecommerce.project.Service;

public interface PaymentService {

    boolean isConfigured();

    String getKeyId();

    /** Creates a Razorpay order and returns its id (order_xxx). */
    String createRazorpayOrder(long amountInPaise, String receipt);

    /** Checks the HMAC signature Razorpay Checkout returns after payment. */
    boolean verifySignature(String razorpayOrderId, String razorpayPaymentId, String signature);

    /** Asks Razorpay for the payment and checks it belongs to the order, has the right amount and succeeded. */
    boolean isPaymentSuccessful(String razorpayPaymentId, String razorpayOrderId, long expectedAmountInPaise);
}

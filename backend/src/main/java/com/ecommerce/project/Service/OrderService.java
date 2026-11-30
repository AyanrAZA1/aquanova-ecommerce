package com.ecommerce.project.Service;

import com.ecommerce.project.Payload.CartLineDTO;
import com.ecommerce.project.Payload.CartQuoteResponce;
import com.ecommerce.project.Payload.CheckoutRequestDTO;
import com.ecommerce.project.Payload.CheckoutResponceDTO;
import com.ecommerce.project.Payload.OrderResponceDTO;
import com.ecommerce.project.Payload.OrderStatusUpdateDto;
import com.ecommerce.project.Payload.PaymentVerifyRequest;

import java.util.List;

public interface OrderService {

    /** Prices a cart on the server (retail or wholesale) - the app shows exactly these numbers. */
    CartQuoteResponce quote(List<CartLineDTO> items);

    CheckoutResponceDTO checkout(CheckoutRequestDTO request);

    OrderResponceDTO verifyPayment(String orderId, PaymentVerifyRequest request);

    OrderResponceDTO markPaymentFailed(String orderId);

    List<OrderResponceDTO> getMyOrders();

    OrderResponceDTO getMyOrder(String orderId);

    OrderResponceDTO cancelMyOrder(String orderId);

    // ---------- admin ----------
    List<OrderResponceDTO> getAllOrders(String status, String orderType, Integer limit);

    OrderResponceDTO getOrder(String orderId);

    OrderResponceDTO updateOrderStatus(String orderId, OrderStatusUpdateDto request);
}

package com.ecommerce.project.Controller;

import com.ecommerce.project.Payload.CartQuoteRequest;
import com.ecommerce.project.Payload.CartQuoteResponce;
import com.ecommerce.project.Payload.CheckoutRequestDTO;
import com.ecommerce.project.Payload.CheckoutResponceDTO;
import com.ecommerce.project.Payload.OrderResponceDTO;
import com.ecommerce.project.Payload.OrderStatusUpdateDto;
import com.ecommerce.project.Payload.PaymentVerifyRequest;
import com.ecommerce.project.Service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/cart/quote")
    public ResponseEntity<CartQuoteResponce> quote(@Valid @RequestBody CartQuoteRequest request) {
        return ResponseEntity.ok(orderService.quote(request.getItems()));
    }

    @PostMapping("/orders/checkout")
    public ResponseEntity<CheckoutResponceDTO> checkout(@Valid @RequestBody CheckoutRequestDTO request) {
        return new ResponseEntity<>(orderService.checkout(request), HttpStatus.CREATED);
    }

    @PostMapping("/orders/{orderId}/verify-payment")
    public ResponseEntity<OrderResponceDTO> verifyPayment(@PathVariable String orderId,
                                                          @Valid @RequestBody PaymentVerifyRequest request) {
        return ResponseEntity.ok(orderService.verifyPayment(orderId, request));
    }

    @PostMapping("/orders/{orderId}/payment-failed")
    public ResponseEntity<OrderResponceDTO> paymentFailed(@PathVariable String orderId) {
        return ResponseEntity.ok(orderService.markPaymentFailed(orderId));
    }

    @GetMapping("/orders/my")
    public ResponseEntity<List<OrderResponceDTO>> getMyOrders() {
        return ResponseEntity.ok(orderService.getMyOrders());
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<OrderResponceDTO> getMyOrder(@PathVariable String orderId) {
        return ResponseEntity.ok(orderService.getMyOrder(orderId));
    }

    @PostMapping("/orders/{orderId}/cancel")
    public ResponseEntity<OrderResponceDTO> cancelMyOrder(@PathVariable String orderId) {
        return ResponseEntity.ok(orderService.cancelMyOrder(orderId));
    }

    // ---------------------------------------------------------------- admin

    @GetMapping("/admin/orders")
    public ResponseEntity<List<OrderResponceDTO>> getAllOrders(
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "orderType", required = false) String orderType,
            @RequestParam(name = "limit", required = false) Integer limit) {
        return ResponseEntity.ok(orderService.getAllOrders(status, orderType, limit));
    }

    @GetMapping("/admin/orders/{orderId}")
    public ResponseEntity<OrderResponceDTO> getOrder(@PathVariable String orderId) {
        return ResponseEntity.ok(orderService.getOrder(orderId));
    }

    @PutMapping("/admin/orders/{orderId}/status")
    public ResponseEntity<OrderResponceDTO> updateOrderStatus(@PathVariable String orderId,
                                                              @Valid @RequestBody OrderStatusUpdateDto request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, request));
    }
}

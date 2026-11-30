package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.APIException;
import com.ecommerce.project.Exception.ForbiddenException;
import com.ecommerce.project.Exception.ResourceNotFoundException;
import com.ecommerce.project.Model.Address;
import com.ecommerce.project.Model.Order;
import com.ecommerce.project.Model.OrderItem;
import com.ecommerce.project.Model.OrderStatus;
import com.ecommerce.project.Model.Product;
import com.ecommerce.project.Model.StatusEvent;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.CartLineDTO;
import com.ecommerce.project.Payload.CartQuoteLineDTO;
import com.ecommerce.project.Payload.CartQuoteResponce;
import com.ecommerce.project.Payload.CheckoutRequestDTO;
import com.ecommerce.project.Payload.CheckoutResponceDTO;
import com.ecommerce.project.Payload.OrderResponceDTO;
import com.ecommerce.project.Payload.OrderStatusUpdateDto;
import com.ecommerce.project.Payload.PaymentVerifyRequest;
import com.ecommerce.project.Repositories.OrderRepo;
import com.ecommerce.project.Repositories.ProductRepo;
import com.ecommerce.project.utils.AuthUtils;
import com.ecommerce.project.utils.IdGenerator;
import com.google.cloud.Timestamp;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.FieldValue;
import com.google.cloud.firestore.Firestore;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static com.ecommerce.project.utils.FirestoreUtils.await;

/**
 * Order flow (same shape as the original project's placeOrder, now on Firestore):
 *  1. price every line on the server (retail or dealer price - never trust the app's price)
 *  2. COD      -> one Firestore transaction: check stock, deduct stock, write the order
 *     RAZORPAY -> save order as PAYMENT_PENDING + create Razorpay order; after the app pays,
 *                 verifyPayment() checks the signature with Razorpay, then runs the same transaction
 *  3. notify the user (in-app + push + e-mail/SMS). The admin panel sees the order instantly
 *     because it listens to the orders collection in real time.
 */
@Service
public class OrderServiceimpl implements OrderService {

    private static final Logger logger = LoggerFactory.getLogger(OrderServiceimpl.class);

    /** Allowed admin transitions. */
    private static final Map<OrderStatus, Set<OrderStatus>> TRANSITIONS = Map.of(
            OrderStatus.PLACED, EnumSet.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, EnumSet.of(OrderStatus.PACKED, OrderStatus.CANCELLED),
            OrderStatus.PACKED, EnumSet.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, EnumSet.of(OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED),
            OrderStatus.OUT_FOR_DELIVERY, EnumSet.of(OrderStatus.DELIVERED),
            OrderStatus.PAYMENT_PENDING, EnumSet.of(OrderStatus.CANCELLED));

    @Autowired
    private Firestore firestore;

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private AddressService addressService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuthUtils authUtils;

    @Autowired
    private ModelMapper modelMapper;

    @Value("${app.retail.free-delivery-above:999}")
    private double freeDeliveryAbove;

    @Value("${app.retail.delivery-fee:49}")
    private double deliveryFee;

    // ------------------------------------------------------------------ pricing

    @Override
    public CartQuoteResponce quote(List<CartLineDTO> items) {
        return priceCart(items, authUtils.isDealer());
    }

    private CartQuoteResponce priceCart(List<CartLineDTO> items, boolean dealer) {
        Map<String, Integer> merged = mergeLines(items);
        List<CartQuoteLineDTO> lines = new ArrayList<>();
        double subtotal = 0;
        double mrpTotal = 0;
        int totalQty = 0;
        boolean orderable = true;

        for (Map.Entry<String, Integer> entry : merged.entrySet()) {
            Product product = productRepo.findById(entry.getKey()).orElse(null);
            int qty = entry.getValue();
            CartQuoteLineDTO line = new CartQuoteLineDTO();
            line.setProductId(entry.getKey());
            line.setQuantity(qty);
            if (product == null || !product.isActive()) {
                line.setName("Unavailable product");
                line.setProblem("This product is no longer available");
                orderable = false;
                lines.add(line);
                continue;
            }
            double unit = ProductServiceimpl.priceFor(product, dealer);
            int minQty = dealer ? Math.max(1, nz(product.getDealerMinQty())) : 1;
            line.setName(product.getName());
            line.setImageUrl(product.getImageUrl());
            line.setUnitPrice(unit);
            line.setMrp(product.getMrp());
            line.setMinOrderQty(minQty);
            line.setStock(nz(product.getStock()));
            line.setLineTotal(round(unit * qty));
            if (nz(product.getStock()) < qty) {
                line.setProblem(nz(product.getStock()) == 0 ? "Out of stock" : "Only " + product.getStock() + " left in stock");
                orderable = false;
            } else if (qty < minQty) {
                line.setProblem("Minimum wholesale quantity is " + minQty);
                orderable = false;
            }
            subtotal += unit * qty;
            mrpTotal += (product.getMrp() != null ? product.getMrp() : unit) * qty;
            totalQty += qty;
            lines.add(line);
        }

        double delivery = dealer || subtotal == 0 || subtotal >= freeDeliveryAbove ? 0 : deliveryFee;
        CartQuoteResponce quote = new CartQuoteResponce();
        quote.setLines(lines);
        quote.setPriceType(dealer ? "WHOLESALE" : "RETAIL");
        quote.setTotalQuantity(totalQty);
        quote.setSubtotal(round(subtotal));
        quote.setSavings(round(Math.max(0, mrpTotal - subtotal)));
        quote.setDeliveryFee(delivery);
        quote.setTotalAmount(round(subtotal + delivery));
        quote.setOrderable(orderable && !lines.isEmpty());
        return quote;
    }

    private Map<String, Integer> mergeLines(List<CartLineDTO> items) {
        Map<String, Integer> merged = new LinkedHashMap<>();
        for (CartLineDTO item : items) {
            merged.merge(item.getProductId(), item.getQuantity(), Integer::sum);
        }
        return merged;
    }

    // ------------------------------------------------------------------ checkout

    @Override
    public CheckoutResponceDTO checkout(CheckoutRequestDTO request) {
        User user = authUtils.loggedInUser();
        boolean dealer = "DEALER".equals(user.getRole());
        Address address = addressService.getOwnedAddress(request.getAddressId(), user.getUid());

        CartQuoteResponce quote = priceCart(request.getItems(), dealer);
        if (!quote.isOrderable()) {
            String problem = quote.getLines().stream().filter(l -> l.getProblem() != null)
                    .map(l -> l.getName() + ": " + l.getProblem()).findFirst().orElse("Cart cannot be ordered");
            throw new APIException(problem);
        }

        Order order = new Order();
        order.setOrderNumber(IdGenerator.humanId(dealer ? "WH" : "AQ"));
        order.setUserId(user.getUid());
        order.setUserName(user.getName());
        order.setUserEmail(user.getEmail());
        order.setUserPhone(user.getPhone() != null ? user.getPhone() : address.getPhone());
        order.setOrderType(dealer ? "WHOLESALE" : "RETAIL");
        order.setBusinessName(dealer ? user.getBusinessName() : null);
        order.setItems(quote.getLines().stream().map(l -> {
            Product p = productRepo.findAllCached().stream()
                    .filter(x -> x.getProductId().equals(l.getProductId())).findFirst().orElse(null);
            return new OrderItem(l.getProductId(), l.getName(), l.getImageUrl(),
                    p != null ? p.getCategory() : null, l.getUnitPrice(), l.getMrp(), l.getQuantity(), l.getLineTotal());
        }).toList());
        order.setTotalQuantity(quote.getTotalQuantity());
        order.setAddress(address);
        order.setSubtotal(quote.getSubtotal());
        order.setSavings(quote.getSavings());
        order.setDeliveryFee(quote.getDeliveryFee());
        order.setTotalAmount(quote.getTotalAmount());
        order.setPaymentMethod(request.getPaymentMethod());
        order.setNotes(request.getNotes());
        order.setCreatedAt(Timestamp.now());
        order.setUpdatedAt(Timestamp.now());

        DocumentReference orderRef = orderRepo.collection().document();
        CheckoutResponceDTO response = new CheckoutResponceDTO();

        if ("COD".equals(request.getPaymentMethod())) {
            order.setPaymentStatus("COD_PENDING");
            order.setStatus(OrderStatus.PLACED.name());
            order.getStatusHistory().add(event(OrderStatus.PLACED, "Order placed - Cash on Delivery"));
            commitWithStockDeduction(orderRef, order);
            order.setOrderId(orderRef.getId());
            afterOrderPlaced(order);
        } else {
            long paise = Math.round(order.getTotalAmount() * 100);
            String razorpayOrderId = paymentService.createRazorpayOrder(paise, order.getOrderNumber());
            order.setRazorpayOrderId(razorpayOrderId);
            order.setPaymentStatus("PENDING");
            order.setStatus(OrderStatus.PAYMENT_PENDING.name());
            order.getStatusHistory().add(event(OrderStatus.PAYMENT_PENDING, "Waiting for online payment"));
            await(orderRef.set(order));
            order.setOrderId(orderRef.getId());
            response.setRazorpayOrderId(razorpayOrderId);
            response.setRazorpayKeyId(paymentService.getKeyId());
            response.setAmountInPaise(paise);
            response.setCurrency("INR");
        }
        response.setOrder(toDto(order));
        return response;
    }

    @Override
    public OrderResponceDTO verifyPayment(String orderId, PaymentVerifyRequest request) {
        Order order = getOwnedOrder(orderId);
        if ("PAID".equals(order.getPaymentStatus())) {
            return toDto(order); // idempotent: the app may retry
        }
        if (!OrderStatus.PAYMENT_PENDING.name().equals(order.getStatus())
                && !OrderStatus.PAYMENT_FAILED.name().equals(order.getStatus())) {
            throw new APIException("This order is not waiting for payment");
        }
        if (!request.getRazorpayOrderId().equals(order.getRazorpayOrderId())) {
            throw new APIException("Payment does not belong to this order");
        }
        long paise = Math.round(order.getTotalAmount() * 100);
        boolean valid = paymentService.verifySignature(request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(), request.getRazorpaySignature())
                && paymentService.isPaymentSuccessful(request.getRazorpayPaymentId(), request.getRazorpayOrderId(), paise);
        if (!valid) {
            orderRepo.update(orderId, Map.of("paymentStatus", "FAILED", "status", OrderStatus.PAYMENT_FAILED.name(),
                    "updatedAt", Timestamp.now()));
            throw new APIException("Payment verification failed");
        }

        DocumentReference orderRef = orderRepo.document(orderId);
        order.setRazorpayPaymentId(request.getRazorpayPaymentId());
        order.setPaymentStatus("PAID");
        order.setStatus(OrderStatus.PLACED.name());
        order.getStatusHistory().add(event(OrderStatus.PLACED, "Payment received via Razorpay"));
        order.setUpdatedAt(Timestamp.now());
        try {
            commitWithStockDeduction(orderRef, order);
        } catch (APIException outOfStock) {
            // Paid, but stock ran out between checkout and payment -> cancel and flag refund.
            order.setStatus(OrderStatus.CANCELLED.name());
            order.setPaymentStatus("REFUND_PENDING");
            order.getStatusHistory().add(event(OrderStatus.CANCELLED, outOfStock.getMessage() + " - refund initiated"));
            order.setStockDeducted(false);
            await(orderRef.set(order));
            order.setOrderId(orderId);
            notificationService.notifyUser(order.getUserId(), "Order cancelled",
                    "Sorry, an item in order " + order.getOrderNumber() + " went out of stock. Your refund has been initiated.",
                    "ORDER", orderId, true);
            return toDto(order);
        }
        order.setOrderId(orderId);
        afterOrderPlaced(order);
        return toDto(order);
    }

    @Override
    public OrderResponceDTO markPaymentFailed(String orderId) {
        Order order = getOwnedOrder(orderId);
        if (OrderStatus.PAYMENT_PENDING.name().equals(order.getStatus())) {
            orderRepo.update(orderId, Map.of("paymentStatus", "FAILED", "status", OrderStatus.PAYMENT_FAILED.name(),
                    "updatedAt", Timestamp.now()));
            order.setPaymentStatus("FAILED");
            order.setStatus(OrderStatus.PAYMENT_FAILED.name());
        }
        return toDto(order);
    }

    /**
     * One Firestore transaction: read every product, make sure there is enough stock, deduct it and
     * write the order. Two people buying the last unit at the same time cannot both succeed.
     */
    private void commitWithStockDeduction(DocumentReference orderRef, Order order) {
        Map<String, Integer> quantities = new LinkedHashMap<>();
        order.getItems().forEach(i -> quantities.merge(i.getProductId(), i.getQuantity(), Integer::sum));

        await(firestore.runTransaction(tx -> {
            Map<DocumentReference, Long> newStock = new LinkedHashMap<>();
            for (Map.Entry<String, Integer> e : quantities.entrySet()) {
                DocumentReference ref = productRepo.document(e.getKey());
                DocumentSnapshot snap = tx.get(ref).get();
                Long stock = snap.exists() ? snap.getLong("stock") : null;
                if (stock == null || stock < e.getValue()) {
                    String name = snap.exists() ? snap.getString("name") : e.getKey();
                    throw new APIException(name + " is out of stock");
                }
                newStock.put(ref, stock - e.getValue());
            }
            newStock.forEach((ref, stock) -> tx.update(ref, "stock", stock, "updatedAt", Timestamp.now()));
            order.setStockDeducted(true);
            tx.set(orderRef, order);
            return null;
        }));
        productRepo.invalidateCache();
    }

    private void afterOrderPlaced(Order order) {
        String body = order.getOrderType().equals("WHOLESALE")
                ? "Your bulk order " + order.getOrderNumber() + " of Rs." + money(order.getTotalAmount()) + " is placed."
                : "Your order " + order.getOrderNumber() + " of Rs." + money(order.getTotalAmount()) + " is placed. We'll notify you when it ships.";
        notificationService.notifyUser(order.getUserId(), "Order placed successfully", body, "ORDER", order.getOrderId(), true);
    }

    // ------------------------------------------------------------------ customer reads

    @Override
    public List<OrderResponceDTO> getMyOrders() {
        return orderRepo.findByUserId(authUtils.loggedInUserId()).stream().map(this::toDto).toList();
    }

    @Override
    public OrderResponceDTO getMyOrder(String orderId) {
        return toDto(getOwnedOrder(orderId));
    }

    @Override
    public OrderResponceDTO cancelMyOrder(String orderId) {
        Order order = getOwnedOrder(orderId);
        OrderStatus current = OrderStatus.valueOf(order.getStatus());
        if (current != OrderStatus.PLACED && current != OrderStatus.CONFIRMED && current != OrderStatus.PAYMENT_PENDING
                && current != OrderStatus.PAYMENT_FAILED) {
            throw new APIException("This order can no longer be cancelled");
        }
        return applyStatus(order, OrderStatus.CANCELLED, "Cancelled by customer");
    }

    private Order getOwnedOrder(String orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));
        if (!order.getUserId().equals(authUtils.loggedInUserId())) {
            throw new ForbiddenException("This order does not belong to you");
        }
        return order;
    }

    // ------------------------------------------------------------------ admin

    @Override
    public List<OrderResponceDTO> getAllOrders(String status, String orderType, Integer limit) {
        int max = limit == null ? 200 : Math.min(limit, 500);
        return orderRepo.findRecent(max).stream()
                .filter(o -> status == null || status.isBlank() || status.equalsIgnoreCase(o.getStatus()))
                .filter(o -> orderType == null || orderType.isBlank() || orderType.equalsIgnoreCase(o.getOrderType()))
                .map(this::toDto)
                .toList();
    }

    @Override
    public OrderResponceDTO getOrder(String orderId) {
        return toDto(orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId)));
    }

    @Override
    public OrderResponceDTO updateOrderStatus(String orderId, OrderStatusUpdateDto request) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));
        OrderStatus target;
        try {
            target = OrderStatus.valueOf(request.getStatus());
        } catch (IllegalArgumentException e) {
            throw new APIException("Unknown status " + request.getStatus());
        }
        OrderStatus current = OrderStatus.valueOf(order.getStatus());
        if (!TRANSITIONS.getOrDefault(current, Set.of()).contains(target)) {
            throw new APIException("Cannot move an order from " + current + " to " + target);
        }
        return applyStatus(order, target, request.getNote());
    }

    private OrderResponceDTO applyStatus(Order order, OrderStatus target, String note) {
        String orderId = order.getOrderId();
        StatusEvent event = event(target, note);
        Map<String, Object> fields = new LinkedHashMap<>();
        fields.put("status", target.name());
        fields.put("updatedAt", Timestamp.now());
        fields.put("statusHistory", FieldValue.arrayUnion(Map.of(
                "status", event.getStatus(), "note", event.getNote() == null ? "" : event.getNote(), "at", event.getAt())));

        if (target == OrderStatus.CANCELLED) {
            if (order.isStockDeducted()) {
                restock(order);
                fields.put("stockDeducted", false);
            }
            if ("PAID".equals(order.getPaymentStatus())) {
                fields.put("paymentStatus", "REFUND_PENDING");
                order.setPaymentStatus("REFUND_PENDING");
            }
        }
        if (target == OrderStatus.DELIVERED && "COD_PENDING".equals(order.getPaymentStatus())) {
            fields.put("paymentStatus", "PAID");
            order.setPaymentStatus("PAID");
        }
        orderRepo.update(orderId, fields);
        order.setStatus(target.name());
        order.getStatusHistory().add(event);

        notificationService.notifyUser(order.getUserId(), titleFor(target),
                "Order " + order.getOrderNumber() + ": " + messageFor(target), "ORDER", orderId,
                target == OrderStatus.SHIPPED || target == OrderStatus.DELIVERED || target == OrderStatus.CANCELLED);
        return toDto(order);
    }

    private void restock(Order order) {
        Map<String, Integer> quantities = new LinkedHashMap<>();
        order.getItems().forEach(i -> quantities.merge(i.getProductId(), i.getQuantity(), Integer::sum));
        quantities.forEach((productId, qty) -> {
            if (productRepo.exists(productId)) {
                productRepo.update(productId, Map.of("stock", FieldValue.increment(qty)));
            }
        });
    }

    // ------------------------------------------------------------------ helpers

    private OrderResponceDTO toDto(Order order) {
        return modelMapper.map(order, OrderResponceDTO.class);
    }

    private StatusEvent event(OrderStatus status, String note) {
        return new StatusEvent(status.name(), note, Timestamp.now());
    }

    private String titleFor(OrderStatus status) {
        return switch (status) {
            case CONFIRMED -> "Order confirmed";
            case PACKED -> "Order packed";
            case SHIPPED -> "Order shipped";
            case OUT_FOR_DELIVERY -> "Out for delivery";
            case DELIVERED -> "Order delivered";
            case CANCELLED -> "Order cancelled";
            default -> "Order update";
        };
    }

    private String messageFor(OrderStatus status) {
        return switch (status) {
            case CONFIRMED -> "confirmed and being prepared.";
            case PACKED -> "packed and ready to ship.";
            case SHIPPED -> "shipped and on its way.";
            case OUT_FOR_DELIVERY -> "out for delivery today.";
            case DELIVERED -> "delivered. Enjoy pure water!";
            case CANCELLED -> "has been cancelled.";
            default -> "status updated.";
        };
    }

    private static int nz(Integer i) {
        return i == null ? 0 : i;
    }

    private static double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private static String money(Double v) {
        return String.format("%,.0f", v == null ? 0 : v);
    }
}

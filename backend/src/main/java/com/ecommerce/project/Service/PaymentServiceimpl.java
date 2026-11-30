package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.APIException;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Base64;
import java.util.HexFormat;

/**
 * Razorpay (test mode) through its REST API - no SDK needed.
 * Flow: backend creates a Razorpay order -> app opens Razorpay Checkout -> app sends back
 * payment_id + signature -> backend verifies the signature AND re-checks the payment with Razorpay.
 * The app is never trusted to say "payment succeeded".
 */
@Service
public class PaymentServiceimpl implements PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentServiceimpl.class);
    private static final String API = "https://api.razorpay.com/v1";

    @Value("${razorpay.key-id:}")
    private String keyId;

    @Value("${razorpay.key-secret:}")
    private String keySecret;

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @Override
    public boolean isConfigured() {
        return keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank();
    }

    @Override
    public String getKeyId() {
        return keyId;
    }

    @Override
    public String createRazorpayOrder(long amountInPaise, String receipt) {
        requireConfigured();
        JsonObject body = new JsonObject();
        body.addProperty("amount", amountInPaise);
        body.addProperty("currency", "INR");
        body.addProperty("receipt", receipt);
        HttpRequest request = HttpRequest.newBuilder(URI.create(API + "/orders"))
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", basicAuth())
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
                .build();
        JsonObject json = send(request);
        return json.get("id").getAsString();
    }

    @Override
    public boolean verifySignature(String razorpayOrderId, String razorpayPaymentId, String signature) {
        requireConfigured();
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal((razorpayOrderId + "|" + razorpayPaymentId).getBytes(StandardCharsets.UTF_8));
            String expected = HexFormat.of().formatHex(digest);
            return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8),
                    signature.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            logger.error("Signature verification error", e);
            return false;
        }
    }

    @Override
    public boolean isPaymentSuccessful(String razorpayPaymentId, String razorpayOrderId, long expectedAmountInPaise) {
        requireConfigured();
        HttpRequest request = HttpRequest.newBuilder(URI.create(API + "/payments/" + razorpayPaymentId))
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", basicAuth())
                .GET()
                .build();
        JsonObject payment = send(request);
        String status = payment.get("status").getAsString();
        String orderId = payment.has("order_id") && !payment.get("order_id").isJsonNull()
                ? payment.get("order_id").getAsString() : null;
        long amount = payment.get("amount").getAsLong();
        boolean ok = razorpayOrderId.equals(orderId) && amount == expectedAmountInPaise
                && ("captured".equals(status) || "authorized".equals(status));
        if (!ok) {
            logger.warn("Razorpay payment {} rejected: status={}, order={}, amount={}", razorpayPaymentId, status, orderId, amount);
        }
        return ok;
    }

    private JsonObject send(HttpRequest request) {
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            JsonObject json = JsonParser.parseString(response.body()).getAsJsonObject();
            if (response.statusCode() >= 300) {
                String description = json.has("error")
                        ? json.getAsJsonObject("error").get("description").getAsString() : response.body();
                throw new APIException("Payment gateway error: " + description);
            }
            return json;
        } catch (APIException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new APIException("Payment gateway request interrupted");
        } catch (Exception e) {
            logger.error("Razorpay request failed", e);
            throw new APIException("Could not reach the payment gateway. Please try again.");
        }
    }

    private String basicAuth() {
        String raw = keyId + ":" + keySecret;
        return "Basic " + Base64.getEncoder().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    private void requireConfigured() {
        if (!isConfigured()) {
            throw new APIException("Online payment is not configured. Please choose Cash on Delivery.");
        }
    }
}

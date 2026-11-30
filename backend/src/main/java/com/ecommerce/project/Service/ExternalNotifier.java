package com.ecommerce.project.Service;

import com.ecommerce.project.Repositories.UserRepository;
import com.google.cloud.firestore.FieldValue;
import com.google.firebase.messaging.AndroidConfig;
import com.google.firebase.messaging.AndroidNotification;
import com.google.firebase.messaging.BatchResponse;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.MessagingErrorCode;
import com.google.firebase.messaging.SendResponse;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * Everything that talks to an outside notification service: FCM push, EmailJS e-mail, TextBee SMS.
 * All methods are @Async so a slow e-mail/SMS provider never slows down placing an order.
 * Each channel is skipped (with a log line) if its keys are not configured.
 */
@Component
public class ExternalNotifier {

    private static final Logger logger = LoggerFactory.getLogger(ExternalNotifier.class);

    @Autowired
    private FirebaseMessaging firebaseMessaging;

    @Autowired
    private UserRepository userRepository;

    @Value("${emailjs.service-id:}")
    private String emailServiceId;
    @Value("${emailjs.template-id:}")
    private String emailTemplateId;
    @Value("${emailjs.public-key:}")
    private String emailPublicKey;
    @Value("${emailjs.private-key:}")
    private String emailPrivateKey;

    @Value("${textbee.api-key:}")
    private String textbeeApiKey;
    @Value("${textbee.device-id:}")
    private String textbeeDeviceId;

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @Async
    public void sendPush(String userId, List<String> tokens, String title, String body, Map<String, String> data) {
        if (tokens == null || tokens.isEmpty()) {
            return;
        }
        try {
            List<Message> messages = tokens.stream().map(token -> Message.builder()
                    .setToken(token)
                    .setNotification(com.google.firebase.messaging.Notification.builder()
                            .setTitle(title).setBody(body).build())
                    .putAllData(data)
                    .setAndroidConfig(AndroidConfig.builder()
                            .setPriority(AndroidConfig.Priority.HIGH)
                            .setNotification(AndroidNotification.builder()
                                    .setChannelId("orders")
                                    .setColor("#0EA5E9")
                                    .build())
                            .build())
                    .build()).toList();
            BatchResponse response = firebaseMessaging.sendEach(messages);
            List<SendResponse> results = response.getResponses();
            for (int i = 0; i < results.size(); i++) {
                SendResponse r = results.get(i);
                if (!r.isSuccessful() && r.getException() != null) {
                    MessagingErrorCode code = r.getException().getMessagingErrorCode();
                    if (code == MessagingErrorCode.UNREGISTERED || code == MessagingErrorCode.INVALID_ARGUMENT) {
                        // token is dead (app uninstalled / re-installed) - stop sending to it
                        userRepository.update(userId, Map.of("fcmTokens", FieldValue.arrayRemove(tokens.get(i))));
                    }
                }
            }
            logger.info("Push sent to user {}: {}/{} delivered", userId, response.getSuccessCount(), tokens.size());
        } catch (Exception e) {
            logger.error("FCM push failed for user {}", userId, e);
        }
    }

    @Async
    public void sendEmail(String toEmail, String toName, String subject, String message) {
        if (isBlank(emailServiceId) || isBlank(emailTemplateId) || isBlank(emailPublicKey) || isBlank(toEmail)) {
            logger.info("EmailJS not configured - skipping e-mail '{}'", subject);
            return;
        }
        JsonObject params = new JsonObject();
        params.addProperty("to_email", toEmail);
        params.addProperty("to_name", toName == null ? "Customer" : toName);
        params.addProperty("subject", subject);
        params.addProperty("message", message);

        JsonObject body = new JsonObject();
        body.addProperty("service_id", emailServiceId);
        body.addProperty("template_id", emailTemplateId);
        body.addProperty("user_id", emailPublicKey);
        if (!isBlank(emailPrivateKey)) {
            body.addProperty("accessToken", emailPrivateKey);
        }
        body.add("template_params", params);
        post("https://api.emailjs.com/api/v1.0/email/send", body.toString(), Map.of(), "EmailJS");
    }

    @Async
    public void sendSms(String phone, String message) {
        if (isBlank(textbeeApiKey) || isBlank(textbeeDeviceId) || isBlank(phone)) {
            logger.info("TextBee not configured or no phone - skipping SMS");
            return;
        }
        String number = phone.startsWith("+") ? phone : "+91" + phone;
        JsonArray recipients = new JsonArray();
        recipients.add(number);
        JsonObject body = new JsonObject();
        body.add("recipients", recipients);
        body.addProperty("message", message);
        post("https://api.textbee.dev/api/v1/gateway/devices/" + textbeeDeviceId + "/send-sms",
                body.toString(), Map.of("x-api-key", textbeeApiKey), "TextBee");
    }

    private void post(String url, String json, Map<String, String> headers, String provider) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(20))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json));
            headers.forEach(builder::header);
            HttpResponse<String> response = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 300) {
                logger.warn("{} returned {}: {}", provider, response.statusCode(), response.body());
            } else {
                logger.info("{} message sent", provider);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Exception e) {
            logger.error("{} request failed", provider, e);
        }
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}

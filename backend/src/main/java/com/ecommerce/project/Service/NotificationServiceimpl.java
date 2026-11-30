package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.ForbiddenException;
import com.ecommerce.project.Exception.ResourceNotFoundException;
import com.ecommerce.project.Model.Notification;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.NotificationDTO;
import com.ecommerce.project.Repositories.NotificationRepo;
import com.ecommerce.project.Repositories.UserRepository;
import com.ecommerce.project.utils.AuthUtils;
import com.google.cloud.Timestamp;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class NotificationServiceimpl implements NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationServiceimpl.class);

    @Autowired
    private NotificationRepo notificationRepo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExternalNotifier externalNotifier;

    @Autowired
    private AuthUtils authUtils;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public void notifyUser(String userId, String title, String body, String type, String refId, boolean alsoEmailAndSms) {
        try {
            Notification notification = new Notification(null, userId, title, body, type, refId, false, Timestamp.now());
            notificationRepo.create(notification);

            User user = userRepository.findById(userId).orElse(null);
            if (user == null) {
                return;
            }
            externalNotifier.sendPush(userId, user.getFcmTokens(), title, body,
                    Map.of("type", type, "refId", refId == null ? "" : refId));
            if (alsoEmailAndSms) {
                externalNotifier.sendEmail(user.getEmail(), user.getName(), title, body);
                externalNotifier.sendSms(user.getPhone(), "AquaNova: " + body);
            }
        } catch (Exception e) {
            // A notification problem must never break the business operation that triggered it.
            logger.error("Could not notify user {}", userId, e);
        }
    }

    @Override
    public List<NotificationDTO> getMyNotifications() {
        return notificationRepo.findByUserId(authUtils.loggedInUserId()).stream()
                .map(n -> modelMapper.map(n, NotificationDTO.class))
                .toList();
    }

    @Override
    public void markRead(String notificationId) {
        Notification notification = notificationRepo.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", notificationId));
        if (!notification.getUserId().equals(authUtils.loggedInUserId())) {
            throw new ForbiddenException("Not your notification");
        }
        notificationRepo.update(notificationId, Map.of("read", true));
    }

    @Override
    public void markAllRead() {
        notificationRepo.findByUserId(authUtils.loggedInUserId()).stream()
                .filter(n -> !n.isRead())
                .forEach(n -> notificationRepo.update(n.getNotificationId(), Map.of("read", true)));
    }
}

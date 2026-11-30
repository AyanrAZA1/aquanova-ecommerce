package com.ecommerce.project.Service;

import com.ecommerce.project.Payload.NotificationDTO;

import java.util.List;

public interface NotificationService {

    /** Saves an in-app notification and sends a push. Optionally also e-mail + SMS. */
    void notifyUser(String userId, String title, String body, String type, String refId, boolean alsoEmailAndSms);

    List<NotificationDTO> getMyNotifications();

    void markRead(String notificationId);

    void markAllRead();
}

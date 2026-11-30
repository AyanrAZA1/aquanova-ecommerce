package com.ecommerce.project.Model;

import com.google.cloud.Timestamp;
import com.google.cloud.firestore.annotation.DocumentId;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Firestore: notifications/{autoId} - in-app notification inbox */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    @DocumentId
    private String notificationId;
    private String userId;
    private String title;
    private String body;
    /** ORDER, SERVICE, DEALER, PROMO */
    private String type;
    private String refId;
    private boolean read;
    private Timestamp createdAt;
}

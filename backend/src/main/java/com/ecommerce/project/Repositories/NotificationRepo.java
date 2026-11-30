package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.Notification;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class NotificationRepo extends FirestoreRepository<Notification> {

    public NotificationRepo(Firestore firestore) {
        super(firestore, AppConst.NOTIFICATIONS, Notification.class);
    }

    public List<Notification> findByUserId(String userId) {
        return findByField("userId", userId).stream()
                .sorted(Comparator.comparing(Notification::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(50)
                .toList();
    }
}

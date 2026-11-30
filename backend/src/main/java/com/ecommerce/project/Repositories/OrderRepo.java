package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.Order;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class OrderRepo extends FirestoreRepository<Order> {

    public OrderRepo(Firestore firestore) {
        super(firestore, AppConst.ORDERS, Order.class);
    }

    /** Newest first. Sorted in memory so no composite Firestore index is needed. */
    public List<Order> findByUserId(String userId) {
        return findByField("userId", userId).stream()
                .sorted(Comparator.comparing(Order::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public List<Order> findRecent(int limit) {
        return query(collection().orderBy("createdAt", com.google.cloud.firestore.Query.Direction.DESCENDING).limit(limit));
    }
}

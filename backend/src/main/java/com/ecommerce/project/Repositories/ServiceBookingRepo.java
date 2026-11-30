package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.ServiceBooking;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class ServiceBookingRepo extends FirestoreRepository<ServiceBooking> {

    public ServiceBookingRepo(Firestore firestore) {
        super(firestore, AppConst.SERVICE_BOOKINGS, ServiceBooking.class);
    }

    public List<ServiceBooking> findByUserId(String userId) {
        return findByField("userId", userId).stream()
                .sorted(Comparator.comparing(ServiceBooking::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public List<ServiceBooking> findAllNewestFirst() {
        return findAll().stream()
                .sorted(Comparator.comparing(ServiceBooking::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }
}

package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.DealerApplication;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class DealerApplicationRepo extends FirestoreRepository<DealerApplication> {

    public DealerApplicationRepo(Firestore firestore) {
        super(firestore, AppConst.DEALER_APPLICATIONS, DealerApplication.class);
    }

    public List<DealerApplication> findByUserId(String userId) {
        return findByField("userId", userId).stream()
                .sorted(Comparator.comparing(DealerApplication::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public List<DealerApplication> findAllNewestFirst() {
        return findAll().stream()
                .sorted(Comparator.comparing(DealerApplication::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }
}

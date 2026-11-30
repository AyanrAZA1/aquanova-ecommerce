package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.Address;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class AddressRepo extends FirestoreRepository<Address> {

    public AddressRepo(Firestore firestore) {
        super(firestore, AppConst.ADDRESSES, Address.class);
    }

    public List<Address> findByUserId(String userId) {
        return findByField("userId", userId).stream()
                .sorted(Comparator.comparing(Address::isDefaultAddress).reversed())
                .toList();
    }
}

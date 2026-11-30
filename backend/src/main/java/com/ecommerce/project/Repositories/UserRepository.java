package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.User;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class UserRepository extends FirestoreRepository<User> {

    public UserRepository(Firestore firestore) {
        super(firestore, AppConst.USERS, User.class);
    }

    public List<User> findByRole(String role) {
        return findByField("role", role);
    }
}

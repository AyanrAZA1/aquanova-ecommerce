package com.ecommerce.project.security.firebase;

import com.ecommerce.project.Model.User;

/**
 * Who is calling the API. Built by FirebaseAuthFilter from a verified Firebase ID token
 * + the users/{uid} Firestore document (the role always comes from Firestore, never from the client).
 */
public record FirebaseUserPrincipal(String uid, String email, String name, String role, User user) {

    public boolean isRegistered() {
        return user != null;
    }

    public boolean isDealer() {
        return "DEALER".equals(role);
    }

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}

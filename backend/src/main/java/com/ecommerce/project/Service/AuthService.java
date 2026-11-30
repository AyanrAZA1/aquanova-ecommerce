package com.ecommerce.project.Service;

import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.ProfileUpdateRequest;
import com.ecommerce.project.Payload.RegisterRequest;
import com.ecommerce.project.Payload.UserProfileResponse;

import java.util.List;

public interface AuthService {

    /** Called once after Firebase sign-up: creates users/{uid} with role CUSTOMER (or ADMIN for configured e-mails). */
    UserProfileResponse register(RegisterRequest request);

    UserProfileResponse me();

    UserProfileResponse updateProfile(ProfileUpdateRequest request);

    void saveFcmToken(String token);

    void removeFcmToken(String token);

    /** Keeps the Firebase custom claim in sync with the Firestore role (used by Firestore security rules). */
    void syncRoleClaim(String uid, String role);

    List<UserProfileResponse> getUsers(String role);

    UserProfileResponse toProfile(User user);
}

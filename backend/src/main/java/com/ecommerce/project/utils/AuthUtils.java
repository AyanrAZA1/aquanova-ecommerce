package com.ecommerce.project.utils;

import com.ecommerce.project.Exception.APIException;
import com.ecommerce.project.Exception.ForbiddenException;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.security.firebase.FirebaseUserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class AuthUtils {

    /** Current caller, or null on a public endpoint called without a token. */
    public FirebaseUserPrincipal currentPrincipalOrNull() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof FirebaseUserPrincipal principal) {
            return principal;
        }
        return null;
    }

    public FirebaseUserPrincipal currentPrincipal() {
        FirebaseUserPrincipal principal = currentPrincipalOrNull();
        if (principal == null) {
            throw new ForbiddenException("Please sign in to continue");
        }
        return principal;
    }

    public String loggedInUserId() {
        return currentPrincipal().uid();
    }

    /** Registered user (has a users/{uid} document). */
    public User loggedInUser() {
        FirebaseUserPrincipal principal = currentPrincipal();
        if (!principal.isRegistered()) {
            throw new APIException("Profile not found. Please complete registration.");
        }
        return principal.user();
    }

    public boolean isDealer() {
        FirebaseUserPrincipal principal = currentPrincipalOrNull();
        return principal != null && principal.isDealer();
    }
}

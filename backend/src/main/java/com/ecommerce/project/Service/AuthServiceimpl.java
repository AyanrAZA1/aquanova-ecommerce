package com.ecommerce.project.Service;

import com.ecommerce.project.Model.AppRole;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.ProfileUpdateRequest;
import com.ecommerce.project.Payload.RegisterRequest;
import com.ecommerce.project.Payload.UserProfileResponse;
import com.ecommerce.project.Repositories.UserRepository;
import com.ecommerce.project.security.firebase.FirebaseUserPrincipal;
import com.ecommerce.project.utils.AuthUtils;
import com.ecommerce.project.utils.IdGenerator;
import com.google.cloud.Timestamp;
import com.google.cloud.firestore.FieldValue;
import com.google.firebase.auth.FirebaseAuth;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthServiceimpl implements AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthServiceimpl.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthUtils authUtils;

    @Autowired
    private FirebaseAuth firebaseAuth;

    @Value("${app.admin-emails:}")
    private String adminEmails;

    @Override
    public UserProfileResponse register(RegisterRequest request) {
        FirebaseUserPrincipal principal = authUtils.currentPrincipal();
        User user = userRepository.findById(principal.uid()).orElse(null);

        if (user == null) {
            // Role is decided HERE, never taken from the request -> nobody can sign up as admin/dealer.
            user = new User();
            user.setEmail(principal.email());
            user.setRole(isAdminEmail(principal.email()) ? AppRole.ADMIN.name() : AppRole.CUSTOMER.name());
            user.setDealerStatus("NONE");
            user.setReferralCode(IdGenerator.random(6));
            user.setFcmTokens(new ArrayList<>());
            user.setCreatedAt(Timestamp.now());
            String code = request.getReferredBy();
            if (code != null && !code.isBlank()
                    && !userRepository.findByField("referralCode", code.trim().toUpperCase(Locale.ROOT)).isEmpty()) {
                user.setReferredBy(code.trim().toUpperCase(Locale.ROOT));
            }
        }
        user.setName(request.getName().trim());
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            user.setPhone(request.getPhone());
        }
        user.setUpdatedAt(Timestamp.now());
        userRepository.save(principal.uid(), user);
        user.setUid(principal.uid());
        syncRoleClaim(principal.uid(), user.getRole());
        return toProfile(user);
    }

    @Override
    public UserProfileResponse me() {
        FirebaseUserPrincipal principal = authUtils.currentPrincipal();
        User user = principal.user();
        if (user == null && isAdminEmail(principal.email())) {
            // Admin account created directly in the Firebase console: create its profile on first login.
            user = new User();
            user.setEmail(principal.email());
            user.setName(principal.name() != null ? principal.name() : "Store Admin");
            user.setRole(AppRole.ADMIN.name());
            user.setDealerStatus("NONE");
            user.setReferralCode(IdGenerator.random(6));
            user.setFcmTokens(new ArrayList<>());
            user.setCreatedAt(Timestamp.now());
            user.setUpdatedAt(Timestamp.now());
            userRepository.save(principal.uid(), user);
            user.setUid(principal.uid());
            syncRoleClaim(principal.uid(), AppRole.ADMIN.name());
            return toProfile(user);
        }
        if (user == null) {
            UserProfileResponse response = new UserProfileResponse();
            response.setUid(principal.uid());
            response.setEmail(principal.email());
            response.setName(principal.name());
            response.setRole(AppRole.CUSTOMER.name());
            response.setDealerStatus("NONE");
            response.setRegistered(false);
            return response;
        }
        // Bootstrap: an e-mail added to ADMIN_EMAILS later is promoted on next login.
        if (isAdminEmail(user.getEmail()) && !AppRole.ADMIN.name().equals(user.getRole())) {
            user.setRole(AppRole.ADMIN.name());
            userRepository.update(principal.uid(), Map.of("role", AppRole.ADMIN.name()));
            syncRoleClaim(principal.uid(), AppRole.ADMIN.name());
        }
        return toProfile(user);
    }

    @Override
    public UserProfileResponse updateProfile(ProfileUpdateRequest request) {
        User user = authUtils.loggedInUser();
        Map<String, Object> fields = new HashMap<>();
        fields.put("name", request.getName().trim());
        fields.put("phone", request.getPhone());
        if (request.getPhotoUrl() != null) {
            fields.put("photoUrl", request.getPhotoUrl());
            user.setPhotoUrl(request.getPhotoUrl());
        }
        fields.put("updatedAt", Timestamp.now());
        userRepository.update(user.getUid(), fields);
        user.setName(request.getName().trim());
        user.setPhone(request.getPhone());
        return toProfile(user);
    }

    @Override
    public void saveFcmToken(String token) {
        userRepository.update(authUtils.loggedInUser().getUid(), Map.of("fcmTokens", FieldValue.arrayUnion(token)));
    }

    @Override
    public void removeFcmToken(String token) {
        userRepository.update(authUtils.loggedInUser().getUid(), Map.of("fcmTokens", FieldValue.arrayRemove(token)));
    }

    @Override
    public void syncRoleClaim(String uid, String role) {
        try {
            firebaseAuth.setCustomUserClaims(uid, Map.of("role", role));
        } catch (Exception e) {
            logger.error("Could not set role claim for {}", uid, e);
        }
    }

    @Override
    public List<UserProfileResponse> getUsers(String role) {
        List<User> users = role == null || role.isBlank() ? userRepository.findAll() : userRepository.findByRole(role);
        return users.stream()
                .sorted(Comparator.comparing(User::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(this::toProfile)
                .toList();
    }

    @Override
    public UserProfileResponse toProfile(User user) {
        UserProfileResponse response = new UserProfileResponse();
        response.setUid(user.getUid());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setRole(user.getRole());
        response.setDealerStatus(user.getDealerStatus());
        response.setBusinessName(user.getBusinessName());
        response.setPhotoUrl(user.getPhotoUrl());
        response.setReferralCode(user.getReferralCode());
        response.setCreatedAt(user.getCreatedAt() == null ? null : user.getCreatedAt().toDate().toInstant().toString());
        response.setRegistered(true);
        return response;
    }

    private boolean isAdminEmail(String email) {
        if (email == null || adminEmails == null || adminEmails.isBlank()) {
            return false;
        }
        Set<String> admins = Arrays.stream(adminEmails.split(","))
                .map(s -> s.trim().toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());
        return admins.contains(email.toLowerCase(Locale.ROOT));
    }
}

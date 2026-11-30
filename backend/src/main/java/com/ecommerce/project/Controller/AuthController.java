package com.ecommerce.project.Controller;

import com.ecommerce.project.Payload.APIResponce;
import com.ecommerce.project.Payload.FcmTokenRequest;
import com.ecommerce.project.Payload.ProfileUpdateRequest;
import com.ecommerce.project.Payload.RegisterRequest;
import com.ecommerce.project.Payload.UserProfileResponse;
import com.ecommerce.project.Service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

/**
 * Sign-up / sign-in themselves happen in Firebase Auth on the device.
 * These endpoints create and read the matching users/{uid} profile in Firestore.
 */
@RestController
@RequestMapping("/api")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/auth/register")
    public ResponseEntity<UserProfileResponse> register(@Valid @RequestBody RegisterRequest request) {
        return new ResponseEntity<>(authService.register(request), HttpStatus.CREATED);
    }

    @GetMapping("/auth/me")
    public ResponseEntity<UserProfileResponse> me() {
        return ResponseEntity.ok(authService.me());
    }

    @PutMapping("/users/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(authService.updateProfile(request));
    }

    @PostMapping("/users/fcm-token")
    public ResponseEntity<APIResponce> saveFcmToken(@Valid @RequestBody FcmTokenRequest request) {
        authService.saveFcmToken(request.getToken());
        return ResponseEntity.ok(new APIResponce("Token saved", true));
    }

    @DeleteMapping("/users/fcm-token")
    public ResponseEntity<APIResponce> removeFcmToken(@Valid @RequestBody FcmTokenRequest request) {
        authService.removeFcmToken(request.getToken());
        return ResponseEntity.ok(new APIResponce("Token removed", true));
    }
}

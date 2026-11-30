package com.ecommerce.project.Controller;

import com.ecommerce.project.Payload.AnalyticsResponce;
import com.ecommerce.project.Payload.SeedResponce;
import com.ecommerce.project.Payload.UserProfileResponse;
import com.ecommerce.project.Service.AnalyticsServics;
import com.ecommerce.project.Service.AuthService;
import com.ecommerce.project.Service.SeedService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AnalyticsServics analyticsServics;

    @Autowired
    private SeedService seedService;

    @Autowired
    private AuthService authService;

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsResponce> getAnalytics() {
        return ResponseEntity.ok(analyticsServics.getAnalytics());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserProfileResponse>> getUsers(@RequestParam(name = "role", required = false) String role) {
        return ResponseEntity.ok(authService.getUsers(role));
    }

    /** One-click: load the 50+ product catalog into Firestore. */
    @PostMapping("/seed")
    public ResponseEntity<SeedResponce> seed(@RequestParam(name = "overwrite", defaultValue = "false") boolean overwrite) {
        return new ResponseEntity<>(seedService.seedCatalog(overwrite), HttpStatus.CREATED);
    }
}

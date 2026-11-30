package com.ecommerce.project.Controller;

import com.ecommerce.project.Payload.APIResponce;
import com.ecommerce.project.Payload.NotificationDTO;
import com.ecommerce.project.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getMyNotifications() {
        return ResponseEntity.ok(notificationService.getMyNotifications());
    }

    @PutMapping("/{notificationId}/read")
    public ResponseEntity<APIResponce> markRead(@PathVariable String notificationId) {
        notificationService.markRead(notificationId);
        return ResponseEntity.ok(new APIResponce("Marked as read", true));
    }

    @PutMapping("/read-all")
    public ResponseEntity<APIResponce> markAllRead() {
        notificationService.markAllRead();
        return ResponseEntity.ok(new APIResponce("All marked as read", true));
    }
}

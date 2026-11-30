package com.ecommerce.project.Controller;

import com.ecommerce.project.Payload.ServiceBookingDTO;
import com.ecommerce.project.Payload.ServiceBookingRequest;
import com.ecommerce.project.Payload.ServiceBookingUpdateRequest;
import com.ecommerce.project.Service.ServiceBookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ServiceBookingController {

    @Autowired
    private ServiceBookingService serviceBookingService;

    @PostMapping("/service-bookings")
    public ResponseEntity<ServiceBookingDTO> createBooking(@Valid @RequestBody ServiceBookingRequest request) {
        return new ResponseEntity<>(serviceBookingService.createBooking(request), HttpStatus.CREATED);
    }

    @GetMapping("/service-bookings/my")
    public ResponseEntity<List<ServiceBookingDTO>> getMyBookings() {
        return ResponseEntity.ok(serviceBookingService.getMyBookings());
    }

    @PostMapping("/service-bookings/{bookingId}/cancel")
    public ResponseEntity<ServiceBookingDTO> cancelMyBooking(@PathVariable String bookingId) {
        return ResponseEntity.ok(serviceBookingService.cancelMyBooking(bookingId));
    }

    // ---------------------------------------------------------------- admin service desk

    @GetMapping("/admin/service-bookings")
    public ResponseEntity<List<ServiceBookingDTO>> getAllBookings(@RequestParam(name = "status", required = false) String status) {
        return ResponseEntity.ok(serviceBookingService.getAllBookings(status));
    }

    @PutMapping("/admin/service-bookings/{bookingId}")
    public ResponseEntity<ServiceBookingDTO> updateBooking(@PathVariable String bookingId,
                                                           @Valid @RequestBody ServiceBookingUpdateRequest request) {
        return ResponseEntity.ok(serviceBookingService.updateBooking(bookingId, request));
    }
}

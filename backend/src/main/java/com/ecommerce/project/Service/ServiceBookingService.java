package com.ecommerce.project.Service;

import com.ecommerce.project.Payload.ServiceBookingDTO;
import com.ecommerce.project.Payload.ServiceBookingRequest;
import com.ecommerce.project.Payload.ServiceBookingUpdateRequest;

import java.util.List;

public interface ServiceBookingService {

    ServiceBookingDTO createBooking(ServiceBookingRequest request);

    List<ServiceBookingDTO> getMyBookings();

    ServiceBookingDTO cancelMyBooking(String bookingId);

    // ---------- admin (service desk) ----------
    List<ServiceBookingDTO> getAllBookings(String status);

    ServiceBookingDTO updateBooking(String bookingId, ServiceBookingUpdateRequest request);
}

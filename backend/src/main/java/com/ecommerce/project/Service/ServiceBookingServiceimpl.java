package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.APIException;
import com.ecommerce.project.Exception.ForbiddenException;
import com.ecommerce.project.Exception.ResourceNotFoundException;
import com.ecommerce.project.Model.Address;
import com.ecommerce.project.Model.ServiceBooking;
import com.ecommerce.project.Model.StatusEvent;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.ServiceBookingDTO;
import com.ecommerce.project.Payload.ServiceBookingRequest;
import com.ecommerce.project.Payload.ServiceBookingUpdateRequest;
import com.ecommerce.project.Repositories.ServiceBookingRepo;
import com.ecommerce.project.utils.AuthUtils;
import com.ecommerce.project.utils.IdGenerator;
import com.google.cloud.Timestamp;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ServiceBookingServiceimpl implements ServiceBookingService {

    @Autowired
    private ServiceBookingRepo serviceBookingRepo;

    @Autowired
    private AddressService addressService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuthUtils authUtils;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public ServiceBookingDTO createBooking(ServiceBookingRequest request) {
        User user = authUtils.loggedInUser();
        LocalDate date = LocalDate.parse(request.getPreferredDate());
        if (date.isBefore(LocalDate.now()) || date.isAfter(LocalDate.now().plusDays(60))) {
            throw new APIException("Please pick a date within the next 60 days");
        }
        Address address = addressService.getOwnedAddress(request.getAddressId(), user.getUid());

        ServiceBooking booking = new ServiceBooking();
        booking.setTicketNumber(IdGenerator.humanId("SRV"));
        booking.setUserId(user.getUid());
        booking.setUserName(user.getName());
        booking.setUserEmail(user.getEmail());
        booking.setPhone(address.getPhone());
        booking.setServiceType(request.getServiceType());
        booking.setProductName(request.getProductName());
        booking.setIssueDescription(request.getIssueDescription());
        booking.setPreferredDate(request.getPreferredDate());
        booking.setTimeSlot(request.getTimeSlot());
        booking.setAddress(address);
        booking.setStatus("REQUESTED");
        booking.getStatusHistory().add(new StatusEvent("REQUESTED", "Service request raised", Timestamp.now()));
        booking.setCreatedAt(Timestamp.now());
        booking.setUpdatedAt(Timestamp.now());
        String id = serviceBookingRepo.create(booking);
        booking.setBookingId(id);

        notificationService.notifyUser(user.getUid(), "Service request booked",
                "Ticket " + booking.getTicketNumber() + " for " + label(request.getServiceType()) + " on "
                        + request.getPreferredDate() + " (" + request.getTimeSlot() + ") is confirmed.",
                "SERVICE", id, true);
        return toDto(booking);
    }

    @Override
    public List<ServiceBookingDTO> getMyBookings() {
        return serviceBookingRepo.findByUserId(authUtils.loggedInUserId()).stream().map(this::toDto).toList();
    }

    @Override
    public ServiceBookingDTO cancelMyBooking(String bookingId) {
        ServiceBooking booking = find(bookingId);
        if (!booking.getUserId().equals(authUtils.loggedInUserId())) {
            throw new ForbiddenException("This booking does not belong to you");
        }
        if (!"REQUESTED".equals(booking.getStatus()) && !"ASSIGNED".equals(booking.getStatus())) {
            throw new APIException("This booking can no longer be cancelled");
        }
        booking.setStatus("CANCELLED");
        booking.getStatusHistory().add(new StatusEvent("CANCELLED", "Cancelled by customer", Timestamp.now()));
        booking.setUpdatedAt(Timestamp.now());
        serviceBookingRepo.save(bookingId, booking);
        return toDto(booking);
    }

    @Override
    public List<ServiceBookingDTO> getAllBookings(String status) {
        return serviceBookingRepo.findAllNewestFirst().stream()
                .filter(b -> status == null || status.isBlank() || status.equalsIgnoreCase(b.getStatus()))
                .map(this::toDto)
                .toList();
    }

    @Override
    public ServiceBookingDTO updateBooking(String bookingId, ServiceBookingUpdateRequest request) {
        ServiceBooking booking = find(bookingId);
        if ("ASSIGNED".equals(request.getStatus())
                && (request.getTechnicianName() == null || request.getTechnicianName().isBlank())) {
            throw new APIException("Please enter the technician's name to assign this ticket");
        }
        boolean statusChanged = !request.getStatus().equals(booking.getStatus());
        booking.setStatus(request.getStatus());
        if (request.getTechnicianName() != null) {
            booking.setTechnicianName(request.getTechnicianName());
        }
        if (request.getTechnicianPhone() != null) {
            booking.setTechnicianPhone(request.getTechnicianPhone());
        }
        booking.setAdminNote(request.getAdminNote());
        booking.setUpdatedAt(Timestamp.now());
        if (statusChanged) {
            booking.getStatusHistory().add(new StatusEvent(request.getStatus(), request.getAdminNote(), Timestamp.now()));
        }
        serviceBookingRepo.save(bookingId, booking);

        if (statusChanged) {
            String body = switch (request.getStatus()) {
                case "ASSIGNED" -> "Technician " + booking.getTechnicianName() + " will visit on "
                        + booking.getPreferredDate() + " (" + booking.getTimeSlot() + ").";
                case "IN_PROGRESS" -> "Your service is in progress.";
                case "COMPLETED" -> "Your service is complete. Thank you for choosing AquaNova!";
                case "CANCELLED" -> "Your service request was cancelled.";
                default -> "Your service request was updated.";
            };
            notificationService.notifyUser(booking.getUserId(), "Service ticket " + booking.getTicketNumber(),
                    body, "SERVICE", bookingId, "ASSIGNED".equals(request.getStatus()));
        }
        return toDto(booking);
    }

    private ServiceBooking find(String bookingId) {
        return serviceBookingRepo.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Service booking", "id", bookingId));
    }

    private String label(String type) {
        return switch (type) {
            case "INSTALLATION" -> "installation";
            case "REPAIR" -> "repair";
            case "FILTER_CHANGE" -> "filter change";
            case "AMC" -> "AMC service";
            default -> "free demo";
        };
    }

    private ServiceBookingDTO toDto(ServiceBooking booking) {
        return modelMapper.map(booking, ServiceBookingDTO.class);
    }
}

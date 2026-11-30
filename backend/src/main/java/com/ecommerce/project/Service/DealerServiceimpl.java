package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.APIException;
import com.ecommerce.project.Exception.ResourceNotFoundException;
import com.ecommerce.project.Model.AppRole;
import com.ecommerce.project.Model.DealerApplication;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.DealerApplicationDTO;
import com.ecommerce.project.Payload.DealerApplicationRequest;
import com.ecommerce.project.Repositories.DealerApplicationRepo;
import com.ecommerce.project.Repositories.UserRepository;
import com.ecommerce.project.utils.AuthUtils;
import com.google.cloud.Timestamp;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Dealer onboarding: a signed-in customer applies -> admin approves/rejects in the admin panel ->
 * on approval the user's role becomes DEALER and from then on the API returns wholesale prices.
 * The role can only be changed here, by an admin.
 */
@Service
public class DealerServiceimpl implements DealerService {

    @Autowired
    private DealerApplicationRepo dealerApplicationRepo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthService authService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuthUtils authUtils;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public DealerApplicationDTO apply(DealerApplicationRequest request) {
        User user = authUtils.loggedInUser();
        if (AppRole.DEALER.name().equals(user.getRole())) {
            throw new APIException("You are already an approved dealer");
        }
        if (AppRole.ADMIN.name().equals(user.getRole())) {
            throw new APIException("Admin accounts cannot apply as dealers");
        }
        boolean pending = dealerApplicationRepo.findByUserId(user.getUid()).stream()
                .anyMatch(a -> "PENDING".equals(a.getStatus()));
        if (pending) {
            throw new APIException("Your application is already under review");
        }

        DealerApplication application = modelMapper.map(request, DealerApplication.class);
        application.setUserId(user.getUid());
        application.setName(user.getName());
        application.setEmail(user.getEmail());
        application.setStatus("PENDING");
        application.setCreatedAt(Timestamp.now());
        String id = dealerApplicationRepo.create(application);
        application.setApplicationId(id);

        userRepository.update(user.getUid(), Map.of("dealerStatus", "PENDING", "updatedAt", Timestamp.now()));
        notificationService.notifyUser(user.getUid(), "Dealer application received",
                "We are reviewing your application for " + request.getBusinessName() + ". You'll hear from us soon.",
                "DEALER", id, false);
        return toDto(application);
    }

    @Override
    public DealerApplicationDTO getMyApplication() {
        return dealerApplicationRepo.findByUserId(authUtils.loggedInUserId()).stream()
                .findFirst()
                .map(this::toDto)
                .orElse(null);
    }

    @Override
    public List<DealerApplicationDTO> getApplications(String status) {
        return dealerApplicationRepo.findAllNewestFirst().stream()
                .filter(a -> status == null || status.isBlank() || status.equalsIgnoreCase(a.getStatus()))
                .map(this::toDto)
                .toList();
    }

    @Override
    public DealerApplicationDTO approve(String applicationId, String note) {
        DealerApplication application = getPending(applicationId);

        Map<String, Object> userFields = new HashMap<>();
        userFields.put("role", AppRole.DEALER.name());
        userFields.put("dealerStatus", "APPROVED");
        userFields.put("businessName", application.getBusinessName());
        userFields.put("updatedAt", Timestamp.now());
        userRepository.update(application.getUserId(), userFields);
        authService.syncRoleClaim(application.getUserId(), AppRole.DEALER.name());

        decide(application, "APPROVED", note);
        notificationService.notifyUser(application.getUserId(), "You're now an AquaNova dealer!",
                "Your dealer account for " + application.getBusinessName()
                        + " is approved. Log in as Dealer to see wholesale prices.", "DEALER", applicationId, true);
        return toDto(application);
    }

    @Override
    public DealerApplicationDTO reject(String applicationId, String note) {
        DealerApplication application = getPending(applicationId);
        userRepository.update(application.getUserId(), Map.of("dealerStatus", "REJECTED", "updatedAt", Timestamp.now()));
        decide(application, "REJECTED", note);
        notificationService.notifyUser(application.getUserId(), "Dealer application update",
                "Your dealer application was not approved." + (note == null || note.isBlank() ? "" : " Reason: " + note),
                "DEALER", applicationId, true);
        return toDto(application);
    }

    private DealerApplication getPending(String applicationId) {
        DealerApplication application = dealerApplicationRepo.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Dealer application", "id", applicationId));
        if (!"PENDING".equals(application.getStatus())) {
            throw new APIException("This application was already " + application.getStatus().toLowerCase());
        }
        return application;
    }

    private void decide(DealerApplication application, String status, String note) {
        application.setStatus(status);
        application.setAdminNote(note);
        application.setReviewedAt(Timestamp.now());
        Map<String, Object> fields = new HashMap<>();
        fields.put("status", status);
        fields.put("adminNote", note);
        fields.put("reviewedAt", application.getReviewedAt());
        dealerApplicationRepo.update(application.getApplicationId(), fields);
    }

    private DealerApplicationDTO toDto(DealerApplication application) {
        return modelMapper.map(application, DealerApplicationDTO.class);
    }
}

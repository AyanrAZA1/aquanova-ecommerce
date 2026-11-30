package com.ecommerce.project.Controller;

import com.ecommerce.project.Payload.DealerApplicationDTO;
import com.ecommerce.project.Payload.DealerApplicationRequest;
import com.ecommerce.project.Payload.DealerDecisionRequest;
import com.ecommerce.project.Service.DealerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api")
public class DealerController {

    @Autowired
    private DealerService dealerService;

    @PostMapping("/dealer/applications")
    public ResponseEntity<DealerApplicationDTO> apply(@Valid @RequestBody DealerApplicationRequest request) {
        return new ResponseEntity<>(dealerService.apply(request), HttpStatus.CREATED);
    }

    @GetMapping("/dealer/applications/me")
    public ResponseEntity<DealerApplicationDTO> getMyApplication() {
        DealerApplicationDTO application = dealerService.getMyApplication();
        return application == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(application);
    }

    // ---------------------------------------------------------------- admin

    @GetMapping("/admin/dealer-applications")
    public ResponseEntity<List<DealerApplicationDTO>> getApplications(@RequestParam(name = "status", required = false) String status) {
        return ResponseEntity.ok(dealerService.getApplications(status));
    }

    @PutMapping("/admin/dealer-applications/{applicationId}/approve")
    public ResponseEntity<DealerApplicationDTO> approve(@PathVariable String applicationId,
                                                        @Valid @RequestBody(required = false) DealerDecisionRequest request) {
        return ResponseEntity.ok(dealerService.approve(applicationId, request == null ? null : request.getNote()));
    }

    @PutMapping("/admin/dealer-applications/{applicationId}/reject")
    public ResponseEntity<DealerApplicationDTO> reject(@PathVariable String applicationId,
                                                       @Valid @RequestBody(required = false) DealerDecisionRequest request) {
        return ResponseEntity.ok(dealerService.reject(applicationId, request == null ? null : request.getNote()));
    }
}

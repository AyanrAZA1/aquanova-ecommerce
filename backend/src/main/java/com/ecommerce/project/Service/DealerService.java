package com.ecommerce.project.Service;

import com.ecommerce.project.Payload.DealerApplicationDTO;
import com.ecommerce.project.Payload.DealerApplicationRequest;

import java.util.List;

public interface DealerService {

    DealerApplicationDTO apply(DealerApplicationRequest request);

    DealerApplicationDTO getMyApplication();

    // ---------- admin ----------
    List<DealerApplicationDTO> getApplications(String status);

    DealerApplicationDTO approve(String applicationId, String note);

    DealerApplicationDTO reject(String applicationId, String note);
}

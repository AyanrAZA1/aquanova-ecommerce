package com.ecommerce.project.Payload;

import java.util.List;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponce {
    private long totalOrders;
    private double totalRevenue;
    private double retailRevenue;
    private double wholesaleRevenue;
    private long todayOrders;
    private Map<String, Long> ordersByStatus;
    private long totalProducts;
    private long lowStockProducts;
    private long customers;
    private long dealers;
    private long pendingDealerApplications;
    private long openServiceTickets;
    private List<Map<String, Object>> revenueLast7Days;
}

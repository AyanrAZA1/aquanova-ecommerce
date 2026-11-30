package com.ecommerce.project.Service;

import com.ecommerce.project.Model.Order;
import com.ecommerce.project.Model.Product;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Payload.AnalyticsResponce;
import com.ecommerce.project.Repositories.DealerApplicationRepo;
import com.ecommerce.project.Repositories.OrderRepo;
import com.ecommerce.project.Repositories.ProductRepo;
import com.ecommerce.project.Repositories.ServiceBookingRepo;
import com.ecommerce.project.Repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class AnalyticsServicsimpl implements AnalyticsServics {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final Set<String> NOT_REVENUE = Set.of("CANCELLED", "PAYMENT_PENDING", "PAYMENT_FAILED");

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DealerApplicationRepo dealerApplicationRepo;

    @Autowired
    private ServiceBookingRepo serviceBookingRepo;

    @Override
    public AnalyticsResponce getAnalytics() {
        List<Order> orders = orderRepo.findAll();
        List<Order> revenueOrders = orders.stream().filter(o -> !NOT_REVENUE.contains(o.getStatus())).toList();
        List<Product> products = productRepo.findAllCached();
        List<User> users = userRepository.findAll();
        LocalDate today = LocalDate.now(IST);

        AnalyticsResponce r = new AnalyticsResponce();
        r.setTotalOrders(revenueOrders.size());
        r.setTotalRevenue(sum(revenueOrders));
        r.setRetailRevenue(sum(revenueOrders.stream().filter(o -> "RETAIL".equals(o.getOrderType())).toList()));
        r.setWholesaleRevenue(sum(revenueOrders.stream().filter(o -> "WHOLESALE".equals(o.getOrderType())).toList()));
        r.setTodayOrders(revenueOrders.stream().filter(o -> today.equals(dateOf(o))).count());
        r.setOrdersByStatus(orders.stream().collect(Collectors.groupingBy(Order::getStatus, TreeMap::new, Collectors.counting())));
        r.setTotalProducts(products.size());
        r.setLowStockProducts(products.stream().filter(p -> p.getStock() != null && p.getStock() <= 5).count());
        r.setCustomers(users.stream().filter(u -> "CUSTOMER".equals(u.getRole())).count());
        r.setDealers(users.stream().filter(u -> "DEALER".equals(u.getRole())).count());
        r.setPendingDealerApplications(dealerApplicationRepo.findByField("status", "PENDING").size());
        r.setOpenServiceTickets(serviceBookingRepo.findAll().stream()
                .filter(b -> !"COMPLETED".equals(b.getStatus()) && !"CANCELLED".equals(b.getStatus())).count());

        Map<LocalDate, Double> byDay = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            byDay.put(today.minusDays(i), 0.0);
        }
        revenueOrders.forEach(o -> {
            LocalDate d = dateOf(o);
            if (d != null && byDay.containsKey(d)) {
                byDay.merge(d, o.getTotalAmount() == null ? 0 : o.getTotalAmount(), Double::sum);
            }
        });
        List<Map<String, Object>> series = new ArrayList<>();
        byDay.forEach((d, v) -> series.add(Map.of("date", d.toString(), "revenue", Math.round(v))));
        r.setRevenueLast7Days(series);
        return r;
    }

    private double sum(List<Order> orders) {
        return orders.stream().mapToDouble(o -> o.getTotalAmount() == null ? 0 : o.getTotalAmount()).sum();
    }

    private LocalDate dateOf(Order o) {
        return o.getCreatedAt() == null ? null : o.getCreatedAt().toDate().toInstant().atZone(IST).toLocalDate();
    }
}

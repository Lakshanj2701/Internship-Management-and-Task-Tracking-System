package com.internship.tracker.controller;

import com.internship.tracker.dto.response.AdminDashboardResponse;
import com.internship.tracker.dto.response.InternDashboardResponse;
import com.internship.tracker.service.DashboardService;
import com.internship.tracker.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardResponse> admin() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/intern")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<InternDashboardResponse> intern() {
        return ResponseEntity.ok(dashboardService.getInternDashboard(SecurityUtils.getCurrentUserId()));
    }

}

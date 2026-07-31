package com.internship.tracker.controller;

import com.internship.tracker.dto.request.CreateInternRequest;
import com.internship.tracker.dto.request.UpdateInternRequest;
import com.internship.tracker.dto.request.UpdateOwnProfileRequest;
import com.internship.tracker.dto.request.UpdateStatusRequest;
import com.internship.tracker.dto.response.InternResponse;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.service.InternService;
import com.internship.tracker.util.PageableUtils;
import com.internship.tracker.util.SecurityUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/interns")
@RequiredArgsConstructor
public class InternController {

    private final InternService internService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InternResponse> create(@Valid @RequestBody CreateInternRequest request) {
        return ResponseEntity.ok(internService.createIntern(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<InternResponse>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtils.build(page, size, sortBy, sortDir);
        return ResponseEntity.ok(internService.listInterns(search, active, pageable));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<InternResponse> me() {
        return ResponseEntity.ok(internService.getOwnProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<InternResponse> updateMe(@Valid @RequestBody UpdateOwnProfileRequest request) {
        return ResponseEntity.ok(internService.updateOwnProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InternResponse> get(@PathVariable String id) {
        return ResponseEntity.ok(internService.getIntern(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InternResponse> update(@PathVariable String id, @Valid @RequestBody UpdateInternRequest request) {
        return ResponseEntity.ok(internService.updateIntern(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InternResponse> updateStatus(@PathVariable String id, @Valid @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(internService.updateStatus(id, request.active()));
    }

}

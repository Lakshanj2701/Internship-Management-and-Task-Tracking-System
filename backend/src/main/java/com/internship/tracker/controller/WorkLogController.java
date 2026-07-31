package com.internship.tracker.controller;

import com.internship.tracker.dto.request.CreateWorkLogRequest;
import com.internship.tracker.dto.request.UpdateWorkLogRequest;
import com.internship.tracker.dto.request.WorkLogCommentRequest;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.dto.response.WorkLogResponse;
import com.internship.tracker.service.WorkLogService;
import com.internship.tracker.util.PageableUtils;
import com.internship.tracker.util.SecurityUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/worklogs")
@RequiredArgsConstructor
public class WorkLogController {

    private final WorkLogService workLogService;

    @PostMapping
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<WorkLogResponse> create(@Valid @RequestBody CreateWorkLogRequest request) {
        return ResponseEntity.ok(workLogService.createWorkLog(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<PagedResponse<WorkLogResponse>> myLogs(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "logDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtils.build(page, size, sortBy, sortDir);
        return ResponseEntity.ok(workLogService.listMy(SecurityUtils.getCurrentUserId(), from, to, pageable));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<WorkLogResponse> update(@PathVariable String id, @Valid @RequestBody UpdateWorkLogRequest request) {
        return ResponseEntity.ok(workLogService.updateWorkLog(id, SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<WorkLogResponse>> listAll(
            @RequestParam(required = false) String internId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Boolean reviewed,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "logDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtils.build(page, size, sortBy, sortDir);
        return ResponseEntity.ok(workLogService.listAll(internId, from, to, reviewed, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('INTERN')")
    public ResponseEntity<WorkLogResponse> get(@PathVariable String id) {
        return ResponseEntity.ok(workLogService.getWorkLog(id));
    }

    @PostMapping("/{id}/comment")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<WorkLogResponse> comment(@PathVariable String id, @Valid @RequestBody WorkLogCommentRequest request) {
        return ResponseEntity.ok(workLogService.addComment(id, request));
    }

}

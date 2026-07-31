package com.internship.tracker.controller;

import com.internship.tracker.dto.request.CreateTaskRequest;
import com.internship.tracker.dto.request.ReviewTaskRequest;
import com.internship.tracker.dto.request.SubmitTaskRequest;
import com.internship.tracker.dto.request.UpdateTaskRequest;
import com.internship.tracker.dto.request.UpdateTaskStatusRequest;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.dto.response.TaskResponse;
import com.internship.tracker.model.enums.TaskPriority;
import com.internship.tracker.model.enums.TaskStatus;
import com.internship.tracker.service.TaskService;
import com.internship.tracker.util.PageableUtils;
import com.internship.tracker.util.SecurityUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TaskResponse> create(@Valid @RequestBody CreateTaskRequest request) {
        return ResponseEntity.ok(taskService.createTask(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<TaskResponse>> list(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) String projectId,
            @RequestParam(required = false) String internId,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtils.build(page, size, sortBy, sortDir);
        return ResponseEntity.ok(taskService.listTasks(status, priority, projectId, internId, overdue, search, pageable));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<PagedResponse<TaskResponse>> myTasks(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) String projectId,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtils.build(page, size, sortBy, sortDir);
        String internId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(taskService.listMyTasks(internId, status, priority, projectId, overdue, search, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('INTERN')")
    public ResponseEntity<TaskResponse> get(@PathVariable String id) {
        return ResponseEntity.ok(taskService.getTask(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TaskResponse> update(@PathVariable String id, @Valid @RequestBody UpdateTaskRequest request) {
        return ResponseEntity.ok(taskService.updateTask(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<TaskResponse> updateStatus(@PathVariable String id, @Valid @RequestBody UpdateTaskStatusRequest request) {
        return ResponseEntity.ok(taskService.updateStatus(id, request));
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasRole('INTERN')")
    public ResponseEntity<TaskResponse> submit(@PathVariable String id, @Valid @RequestBody SubmitTaskRequest request) {
        return ResponseEntity.ok(taskService.submitTask(id, request));
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TaskResponse> review(@PathVariable String id, @Valid @RequestBody ReviewTaskRequest request) {
        return ResponseEntity.ok(taskService.reviewTask(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

}

package com.internship.tracker.dto.response;

import com.internship.tracker.model.Project;
import com.internship.tracker.model.enums.ProjectStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record ProjectResponse(
        String id,
        String name,
        String description,
        List<String> technologies,
        LocalDate deadline,
        ProjectStatus status,
        List<InternSummaryResponse> assignedInterns,
        String createdBy,
        Instant createdAt,
        Instant updatedAt
) {

    public static ProjectResponse from(Project project, List<InternSummaryResponse> assignedInterns) {
        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getTechnologies(),
                project.getDeadline(),
                project.getStatus(),
                assignedInterns,
                project.getCreatedBy(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }

}

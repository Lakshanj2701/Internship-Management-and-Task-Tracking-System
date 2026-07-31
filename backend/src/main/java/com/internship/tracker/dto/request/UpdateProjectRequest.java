package com.internship.tracker.dto.request;

import com.internship.tracker.model.enums.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record UpdateProjectRequest(

        @NotBlank(message = "Name is required")
        String name,

        @NotBlank(message = "Description is required")
        String description,

        List<String> technologies,

        @NotNull(message = "Deadline is required")
        LocalDate deadline,

        @NotNull(message = "Status is required")
        ProjectStatus status

) {
}

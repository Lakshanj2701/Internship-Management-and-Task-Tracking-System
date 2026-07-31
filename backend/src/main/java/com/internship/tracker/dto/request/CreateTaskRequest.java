package com.internship.tracker.dto.request;

import com.internship.tracker.model.enums.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record CreateTaskRequest(

        @NotBlank(message = "Title is required")
        String title,

        @NotBlank(message = "Description is required")
        String description,

        @NotBlank(message = "Project id is required")
        String projectId,

        @NotBlank(message = "Assigned intern id is required")
        String assignedInternId,

        TaskPriority priority,

        @NotNull(message = "Deadline is required")
        LocalDate deadline

) {
}

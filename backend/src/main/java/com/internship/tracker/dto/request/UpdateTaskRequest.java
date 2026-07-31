package com.internship.tracker.dto.request;

import com.internship.tracker.model.enums.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record UpdateTaskRequest(

        @NotBlank(message = "Title is required")
        String title,

        @NotBlank(message = "Description is required")
        String description,

        @NotNull(message = "Priority is required")
        TaskPriority priority,

        @NotNull(message = "Deadline is required")
        LocalDate deadline,

        @NotBlank(message = "Assigned intern id is required")
        String assignedInternId

) {
}

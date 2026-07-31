package com.internship.tracker.dto.request;

import com.internship.tracker.model.enums.TaskStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateTaskStatusRequest(

        @NotNull(message = "Status is required")
        TaskStatus status,

        @Min(value = 0, message = "Progress percentage must be at least 0")
        @Max(value = 100, message = "Progress percentage must be at most 100")
        Integer progressPercentage

) {
}

package com.internship.tracker.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record CreateWorkLogRequest(

        @NotNull(message = "Log date is required")
        LocalDate logDate,

        @NotBlank(message = "Completed work is required")
        String completedWork,

        @NotBlank(message = "Current work is required")
        String currentWork,

        String challenges,

        @NotNull(message = "Hours worked is required")
        @DecimalMin(value = "0.0", inclusive = false, message = "Hours worked must be greater than 0")
        @DecimalMax(value = "24.0", message = "Hours worked cannot exceed 24")
        Double hoursWorked,

        @NotBlank(message = "Next day plan is required")
        String nextDayPlan

) {
}

package com.internship.tracker.dto.request;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record CreateProjectRequest(

        @NotBlank(message = "Name is required")
        String name,

        @NotBlank(message = "Description is required")
        String description,

        List<String> technologies,

        @NotNull(message = "Deadline is required")
        @FutureOrPresent(message = "Deadline must be today or in the future")
        LocalDate deadline,

        List<String> assignedInternIds

) {
}

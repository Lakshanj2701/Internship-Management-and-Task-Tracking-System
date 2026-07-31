package com.internship.tracker.dto.request;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record UpdateInternRequest(

        @NotBlank(message = "Full name is required")
        String fullName,

        String internId,

        String phone,

        String university,

        LocalDate startDate,

        LocalDate endDate

) {
}

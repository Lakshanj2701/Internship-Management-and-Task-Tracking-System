package com.internship.tracker.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record UpdateProjectInternsRequest(

        @NotNull(message = "internIds is required")
        List<String> internIds

) {
}

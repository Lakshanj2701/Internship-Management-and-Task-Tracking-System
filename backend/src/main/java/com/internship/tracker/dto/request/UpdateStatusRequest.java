package com.internship.tracker.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(

        @NotNull(message = "active is required")
        Boolean active

) {
}

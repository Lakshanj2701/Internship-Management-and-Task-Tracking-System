package com.internship.tracker.dto.request;

import com.internship.tracker.model.enums.ReviewAction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReviewTaskRequest(

        @NotNull(message = "Action is required")
        ReviewAction action,

        @NotBlank(message = "Comment is required")
        String comment

) {
}

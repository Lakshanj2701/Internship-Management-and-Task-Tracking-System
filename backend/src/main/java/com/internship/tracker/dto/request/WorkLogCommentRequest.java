package com.internship.tracker.dto.request;

import jakarta.validation.constraints.NotBlank;

public record WorkLogCommentRequest(

        @NotBlank(message = "Comment is required")
        String comment

) {
}

package com.internship.tracker.dto.request;

import jakarta.validation.constraints.Pattern;

public record SubmitTaskRequest(

        @Pattern(regexp = "^https?://.+$", message = "Repository link must be a valid URL")
        String repositoryLink,

        @Pattern(regexp = "^https?://.+$", message = "Document link must be a valid URL")
        String documentLink,

        String notes

) {
}

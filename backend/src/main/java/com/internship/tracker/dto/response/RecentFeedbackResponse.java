package com.internship.tracker.dto.response;

import com.internship.tracker.model.enums.ReviewAction;

import java.time.Instant;

public record RecentFeedbackResponse(
        String taskId,
        String taskTitle,
        String comment,
        ReviewAction action,
        String givenByName,
        Instant givenAt
) {
}

package com.internship.tracker.dto.response;

import com.internship.tracker.model.embedded.Feedback;
import com.internship.tracker.model.enums.ReviewAction;

import java.time.Instant;

public record FeedbackResponse(
        String comment,
        ReviewAction action,
        String givenBy,
        String givenByName,
        Instant givenAt
) {

    public static FeedbackResponse from(Feedback feedback) {
        return new FeedbackResponse(
                feedback.getComment(),
                feedback.getAction(),
                feedback.getGivenBy(),
                feedback.getGivenByName(),
                feedback.getGivenAt()
        );
    }

}

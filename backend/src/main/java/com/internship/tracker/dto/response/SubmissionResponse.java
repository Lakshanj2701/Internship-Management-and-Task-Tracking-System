package com.internship.tracker.dto.response;

import com.internship.tracker.model.embedded.Submission;

import java.time.Instant;

public record SubmissionResponse(
        String repositoryLink,
        String documentLink,
        String notes,
        Instant submittedAt
) {

    public static SubmissionResponse from(Submission submission) {
        if (submission == null) {
            return null;
        }
        return new SubmissionResponse(
                submission.getRepositoryLink(),
                submission.getDocumentLink(),
                submission.getNotes(),
                submission.getSubmittedAt()
        );
    }

}

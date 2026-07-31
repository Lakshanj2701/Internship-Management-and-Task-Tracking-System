package com.internship.tracker.dto.response;

import com.internship.tracker.model.Task;
import com.internship.tracker.model.enums.TaskPriority;
import com.internship.tracker.model.enums.TaskStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record TaskResponse(
        String id,
        String title,
        String description,
        String projectId,
        String projectName,
        InternSummaryResponse assignedIntern,
        TaskPriority priority,
        TaskStatus status,
        LocalDate deadline,
        int progressPercentage,
        SubmissionResponse submission,
        List<FeedbackResponse> feedbackHistory,
        String createdBy,
        Instant createdAt,
        Instant updatedAt
) {

    public static TaskResponse from(Task task, String projectName, InternSummaryResponse assignedIntern) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getProjectId(),
                projectName,
                assignedIntern,
                task.getPriority(),
                task.getStatus(),
                task.getDeadline(),
                task.getProgressPercentage(),
                SubmissionResponse.from(task.getSubmission()),
                task.getFeedbackHistory().stream().map(FeedbackResponse::from).toList(),
                task.getCreatedBy(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }

}

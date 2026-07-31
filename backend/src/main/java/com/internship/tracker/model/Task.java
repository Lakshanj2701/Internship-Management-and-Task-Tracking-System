package com.internship.tracker.model;

import com.internship.tracker.model.embedded.Feedback;
import com.internship.tracker.model.embedded.Submission;
import com.internship.tracker.model.enums.TaskPriority;
import com.internship.tracker.model.enums.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tasks")
public class Task {

    @Id
    private String id;

    private String title;

    private String description;

    private String projectId;

    private String assignedInternId;

    @Builder.Default
    private TaskPriority priority = TaskPriority.MEDIUM;

    @Builder.Default
    private TaskStatus status = TaskStatus.TODO;

    private LocalDate deadline;

    @Builder.Default
    private int progressPercentage = 0;

    private Submission submission;

    @Builder.Default
    private List<Feedback> feedbackHistory = new ArrayList<>();

    private String createdBy;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

}

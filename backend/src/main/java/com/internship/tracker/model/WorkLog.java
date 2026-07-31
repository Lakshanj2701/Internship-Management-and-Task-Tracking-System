package com.internship.tracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "work_logs")
@CompoundIndex(name = "intern_logdate_unique", def = "{'internId': 1, 'logDate': 1}", unique = true)
public class WorkLog {

    @Id
    private String id;

    private String internId;

    private LocalDate logDate;

    private String completedWork;

    private String currentWork;

    private String challenges;

    private double hoursWorked;

    private String nextDayPlan;

    private String supervisorComment;

    @Builder.Default
    private boolean reviewed = false;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

}

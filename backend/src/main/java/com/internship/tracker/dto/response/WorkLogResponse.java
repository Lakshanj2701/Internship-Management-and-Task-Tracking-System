package com.internship.tracker.dto.response;

import com.internship.tracker.model.WorkLog;

import java.time.Instant;
import java.time.LocalDate;

public record WorkLogResponse(
        String id,
        String internId,
        LocalDate logDate,
        String completedWork,
        String currentWork,
        String challenges,
        double hoursWorked,
        String nextDayPlan,
        String supervisorComment,
        boolean reviewed,
        Instant createdAt,
        Instant updatedAt
) {

    public static WorkLogResponse from(WorkLog workLog) {
        return new WorkLogResponse(
                workLog.getId(),
                workLog.getInternId(),
                workLog.getLogDate(),
                workLog.getCompletedWork(),
                workLog.getCurrentWork(),
                workLog.getChallenges(),
                workLog.getHoursWorked(),
                workLog.getNextDayPlan(),
                workLog.getSupervisorComment(),
                workLog.isReviewed(),
                workLog.getCreatedAt(),
                workLog.getUpdatedAt()
        );
    }

}

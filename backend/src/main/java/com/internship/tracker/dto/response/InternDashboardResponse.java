package com.internship.tracker.dto.response;

import java.util.List;

public record InternDashboardResponse(
        long myActiveTasks,
        long myPendingTasks,
        long mySubmittedTasks,
        long myCompletedTasks,
        long myOverdueTasks,
        long myProjects,
        long logsThisWeek,
        double hoursThisWeek,
        List<RecentFeedbackResponse> recentFeedback
) {
}

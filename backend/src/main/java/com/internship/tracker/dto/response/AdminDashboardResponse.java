package com.internship.tracker.dto.response;

import java.util.List;

public record AdminDashboardResponse(
        long activeInterns,
        long totalInterns,
        long activeProjects,
        long totalProjects,
        long pendingTasks,
        long submittedTasks,
        long completedTasks,
        long overdueTasks,
        long unreviewedWorkLogs,
        List<ActivityEventResponse> recentActivity
) {
}

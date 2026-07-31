package com.internship.tracker.service;

import com.internship.tracker.dto.response.ActivityEventResponse;
import com.internship.tracker.dto.response.AdminDashboardResponse;
import com.internship.tracker.dto.response.InternDashboardResponse;
import com.internship.tracker.dto.response.RecentFeedbackResponse;
import com.internship.tracker.model.Task;
import com.internship.tracker.model.User;
import com.internship.tracker.model.WorkLog;
import com.internship.tracker.model.embedded.Feedback;
import com.internship.tracker.model.enums.ProjectStatus;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.model.enums.TaskStatus;
import com.internship.tracker.repository.ProjectRepository;
import com.internship.tracker.repository.TaskRepository;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.repository.WorkLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final List<TaskStatus> PENDING_STATUSES = List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS);
    private static final List<TaskStatus> OPEN_STATUSES =
            List.of(TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.SUBMITTED, TaskStatus.REVISION_REQUIRED);

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final WorkLogRepository workLogRepository;
    private final MongoTemplate mongoTemplate;

    public AdminDashboardResponse getAdminDashboard() {
        long activeInterns = userRepository.countByRoleAndActiveTrue(Role.INTERN);
        long totalInterns = userRepository.countByRole(Role.INTERN);
        long activeProjects = projectRepository.countByStatus(ProjectStatus.ACTIVE);
        long totalProjects = projectRepository.count();
        long pendingTasks = taskRepository.countByStatusIn(PENDING_STATUSES);
        long submittedTasks = taskRepository.countByStatus(TaskStatus.SUBMITTED);
        long completedTasks = taskRepository.countByStatus(TaskStatus.COMPLETED);
        long overdueTasks = countOverdueTasks();
        long unreviewedWorkLogs = workLogRepository.countByReviewedFalse();

        return new AdminDashboardResponse(
                activeInterns, totalInterns, activeProjects, totalProjects,
                pendingTasks, submittedTasks, completedTasks, overdueTasks,
                unreviewedWorkLogs, buildRecentActivity(10)
        );
    }

    public InternDashboardResponse getInternDashboard(String internId) {
        List<Task> myTasks = taskRepository.findByAssignedInternId(internId);

        long myActiveTasks = myTasks.stream().filter(t -> OPEN_STATUSES.contains(t.getStatus())).count();
        long myPendingTasks = myTasks.stream().filter(t -> PENDING_STATUSES.contains(t.getStatus())).count();
        long mySubmittedTasks = myTasks.stream().filter(t -> t.getStatus() == TaskStatus.SUBMITTED).count();
        long myCompletedTasks = myTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long myOverdueTasks = myTasks.stream()
                .filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getDeadline().isBefore(LocalDate.now()))
                .count();
        long myProjects = projectRepository.findByAssignedInternIdsContaining(internId).size();

        LocalDate weekStart = LocalDate.now().with(DayOfWeek.MONDAY);
        LocalDate weekEnd = weekStart.plusDays(6);
        List<WorkLog> logsThisWeek = workLogRepository.findByInternIdAndLogDateBetween(internId, weekStart, weekEnd);
        double hoursThisWeek = logsThisWeek.stream().mapToDouble(WorkLog::getHoursWorked).sum();

        List<RecentFeedbackResponse> recentFeedback = myTasks.stream()
                .flatMap(t -> t.getFeedbackHistory().stream().map(f -> toRecentFeedback(t, f)))
                .sorted(Comparator.comparing(RecentFeedbackResponse::givenAt).reversed())
                .limit(5)
                .toList();

        return new InternDashboardResponse(
                myActiveTasks, myPendingTasks, mySubmittedTasks, myCompletedTasks, myOverdueTasks,
                myProjects, logsThisWeek.size(), hoursThisWeek, recentFeedback
        );
    }

    private long countOverdueTasks() {
        Criteria criteria = Criteria.where("deadline").lt(LocalDate.now())
                .and("status").ne(TaskStatus.COMPLETED);
        return mongoTemplate.count(Query.query(criteria), Task.class);
    }

    private RecentFeedbackResponse toRecentFeedback(Task task, Feedback feedback) {
        return new RecentFeedbackResponse(
                task.getId(), task.getTitle(), feedback.getComment(),
                feedback.getAction(), feedback.getGivenByName(), feedback.getGivenAt()
        );
    }

    private List<ActivityEventResponse> buildRecentActivity(int limit) {
        Map<String, String> userNames = new HashMap<>();
        List<ActivityEventResponse> events = new java.util.ArrayList<>();

        List<Task> tasks = taskRepository.findAll();
        for (Task task : tasks) {
            String creatorName = resolveUserName(userNames, task.getCreatedBy());
            events.add(new ActivityEventResponse("TASK_CREATED",
                    "Task \"" + task.getTitle() + "\" created", creatorName, task.getCreatedAt()));

            if (task.getSubmission() != null) {
                String internName = resolveUserName(userNames, task.getAssignedInternId());
                events.add(new ActivityEventResponse("TASK_SUBMITTED",
                        "Task \"" + task.getTitle() + "\" submitted", internName, task.getSubmission().getSubmittedAt()));
            }

            for (Feedback feedback : task.getFeedbackHistory()) {
                events.add(new ActivityEventResponse("TASK_REVIEWED",
                        "Task \"" + task.getTitle() + "\" reviewed: " + feedback.getAction(),
                        feedback.getGivenByName(), feedback.getGivenAt()));
            }
        }

        List<WorkLog> workLogs = workLogRepository.findAll();
        for (WorkLog workLog : workLogs) {
            String internName = resolveUserName(userNames, workLog.getInternId());
            events.add(new ActivityEventResponse("WORKLOG_SUBMITTED",
                    "Work log submitted for " + workLog.getLogDate(), internName, workLog.getCreatedAt()));
        }

        return events.stream()
                .filter(e -> e.timestamp() != null)
                .sorted(Comparator.comparing(ActivityEventResponse::timestamp).reversed())
                .limit(limit)
                .toList();
    }

    private String resolveUserName(Map<String, String> cache, String userId) {
        if (userId == null) {
            return "Unknown";
        }
        return cache.computeIfAbsent(userId, id -> userRepository.findById(id)
                .map(User::getFullName)
                .orElse("Unknown"));
    }

}

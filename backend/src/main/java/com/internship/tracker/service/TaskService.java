package com.internship.tracker.service;

import com.internship.tracker.dto.request.CreateTaskRequest;
import com.internship.tracker.dto.request.ReviewTaskRequest;
import com.internship.tracker.dto.request.SubmitTaskRequest;
import com.internship.tracker.dto.request.UpdateTaskRequest;
import com.internship.tracker.dto.request.UpdateTaskStatusRequest;
import com.internship.tracker.dto.response.InternSummaryResponse;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.dto.response.TaskResponse;
import com.internship.tracker.exception.InvalidOperationException;
import com.internship.tracker.exception.ResourceNotFoundException;
import com.internship.tracker.model.Project;
import com.internship.tracker.model.Task;
import com.internship.tracker.model.User;
import com.internship.tracker.model.embedded.Feedback;
import com.internship.tracker.model.embedded.Submission;
import com.internship.tracker.model.enums.ReviewAction;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.model.enums.TaskPriority;
import com.internship.tracker.model.enums.TaskStatus;
import com.internship.tracker.repository.ProjectRepository;
import com.internship.tracker.repository.TaskRepository;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.security.UserPrincipal;
import com.internship.tracker.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class TaskService {

    private static final Map<TaskStatus, Set<TaskStatus>> INTERN_STATUS_TRANSITIONS = Map.of(
            TaskStatus.TODO, Set.of(TaskStatus.IN_PROGRESS),
            TaskStatus.REVISION_REQUIRED, Set.of(TaskStatus.IN_PROGRESS)
    );

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;

    public TaskResponse createTask(CreateTaskRequest request) {
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + request.projectId()));
        assertAssignableIntern(request.assignedInternId());

        Task task = Task.builder()
                .title(request.title())
                .description(request.description())
                .projectId(project.getId())
                .assignedInternId(request.assignedInternId())
                .priority(request.priority() != null ? request.priority() : TaskPriority.MEDIUM)
                .status(TaskStatus.TODO)
                .deadline(request.deadline())
                .progressPercentage(0)
                .createdBy(SecurityUtils.getCurrentUserId())
                .build();

        return toResponse(taskRepository.save(task));
    }

    public PagedResponse<TaskResponse> listTasks(TaskStatus status, TaskPriority priority, String projectId,
                                                  String internId, Boolean overdue, String search, Pageable pageable) {
        Criteria criteria = buildFilterCriteria(status, priority, projectId, internId, overdue, search);
        return search(criteria, pageable);
    }

    public PagedResponse<TaskResponse> listMyTasks(String internId, TaskStatus status, TaskPriority priority,
                                                    String projectId, Boolean overdue, String search, Pageable pageable) {
        Criteria criteria = buildFilterCriteria(status, priority, projectId, internId, overdue, search);
        return search(criteria, pageable);
    }

    public TaskResponse getTask(String id) {
        Task task = getTaskEntity(id);
        if (!SecurityUtils.isAdmin() && !task.getAssignedInternId().equals(SecurityUtils.getCurrentUserId())) {
            throw new AccessDeniedException("You are not assigned to this task");
        }
        return toResponse(task);
    }

    public TaskResponse updateTask(String id, UpdateTaskRequest request) {
        Task task = getTaskEntity(id);
        assertAssignableIntern(request.assignedInternId());

        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setPriority(request.priority());
        task.setDeadline(request.deadline());
        task.setAssignedInternId(request.assignedInternId());
        return toResponse(taskRepository.save(task));
    }

    public TaskResponse updateStatus(String id, UpdateTaskStatusRequest request) {
        Task task = getTaskEntity(id);
        assertAssignee(task);

        TaskStatus from = task.getStatus();
        TaskStatus to = request.status();
        Set<TaskStatus> allowed = INTERN_STATUS_TRANSITIONS.getOrDefault(from, Set.of());
        if (!allowed.contains(to)) {
            throw new InvalidOperationException("Cannot move task from " + from + " to " + to);
        }

        task.setStatus(to);
        int progress = request.progressPercentage() != null ? request.progressPercentage() : task.getProgressPercentage();
        if (from == TaskStatus.TODO && to == TaskStatus.IN_PROGRESS && progress == 0) {
            progress = 1;
        }
        task.setProgressPercentage(progress);
        return toResponse(taskRepository.save(task));
    }

    public TaskResponse submitTask(String id, SubmitTaskRequest request) {
        Task task = getTaskEntity(id);
        assertAssignee(task);

        TaskStatus from = task.getStatus();
        if (from != TaskStatus.IN_PROGRESS && from != TaskStatus.REVISION_REQUIRED) {
            throw new InvalidOperationException("Cannot move task from " + from + " to SUBMITTED");
        }
        if (!StringUtils.hasText(request.repositoryLink())
                && !StringUtils.hasText(request.documentLink())
                && !StringUtils.hasText(request.notes())) {
            throw new InvalidOperationException("At least one of repositoryLink, documentLink or notes is required");
        }

        Submission submission = Submission.builder()
                .repositoryLink(request.repositoryLink())
                .documentLink(request.documentLink())
                .notes(request.notes())
                .submittedAt(Instant.now())
                .build();

        task.setSubmission(submission);
        task.setStatus(TaskStatus.SUBMITTED);
        return toResponse(taskRepository.save(task));
    }

    public TaskResponse reviewTask(String id, ReviewTaskRequest request) {
        Task task = getTaskEntity(id);
        if (task.getStatus() != TaskStatus.SUBMITTED) {
            throw new InvalidOperationException("Cannot review a task that is not SUBMITTED");
        }

        UserPrincipal admin = SecurityUtils.getCurrentPrincipal();
        Feedback feedback = Feedback.builder()
                .comment(request.comment())
                .action(request.action())
                .givenBy(admin.getId())
                .givenByName(admin.getUser().getFullName())
                .givenAt(Instant.now())
                .build();
        task.getFeedbackHistory().add(feedback);

        if (request.action() == ReviewAction.APPROVED) {
            task.setStatus(TaskStatus.COMPLETED);
            task.setProgressPercentage(100);
        } else {
            task.setStatus(TaskStatus.REVISION_REQUIRED);
        }

        return toResponse(taskRepository.save(task));
    }

    public void deleteTask(String id) {
        Task task = getTaskEntity(id);
        taskRepository.delete(task);
    }

    private PagedResponse<TaskResponse> search(Criteria criteria, Pageable pageable) {
        Query query = Query.query(criteria).with(pageable);
        List<TaskResponse> content = mongoTemplate.find(query, Task.class).stream()
                .map(this::toResponse)
                .toList();
        long total = mongoTemplate.count(Query.query(criteria), Task.class);

        Page<TaskResponse> page = new PageImpl<>(content, pageable, total);
        return PagedResponse.of(page);
    }

    private Criteria buildFilterCriteria(TaskStatus status, TaskPriority priority, String projectId,
                                          String internId, Boolean overdue, String search) {
        Criteria criteria = new Criteria();
        if (status != null) {
            criteria.and("status").is(status);
        } else if (Boolean.TRUE.equals(overdue)) {
            criteria.and("status").ne(TaskStatus.COMPLETED);
        }
        if (priority != null) {
            criteria.and("priority").is(priority);
        }
        if (StringUtils.hasText(projectId)) {
            criteria.and("projectId").is(projectId);
        }
        if (StringUtils.hasText(internId)) {
            criteria.and("assignedInternId").is(internId);
        }
        if (Boolean.TRUE.equals(overdue)) {
            criteria.and("deadline").lt(LocalDate.now());
        }
        if (StringUtils.hasText(search)) {
            criteria.and("title").regex(search, "i");
        }
        return criteria;
    }

    private void assertAssignee(Task task) {
        if (!task.getAssignedInternId().equals(SecurityUtils.getCurrentUserId())) {
            throw new AccessDeniedException("You are not assigned to this task");
        }
    }

    private void assertAssignableIntern(String internId) {
        User user = userRepository.findById(internId)
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found with id: " + internId));
        if (user.getRole() != Role.INTERN || !user.isActive()) {
            throw new InvalidOperationException("Task can only be assigned to an active intern");
        }
    }

    private Task getTaskEntity(String id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    private TaskResponse toResponse(Task task) {
        String projectName = projectRepository.findById(task.getProjectId())
                .map(Project::getName)
                .orElse(null);
        InternSummaryResponse intern = userRepository.findById(task.getAssignedInternId())
                .map(InternSummaryResponse::from)
                .orElse(null);
        return TaskResponse.from(task, projectName, intern);
    }

}

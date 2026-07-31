package com.internship.tracker.service;

import com.internship.tracker.dto.request.ReviewTaskRequest;
import com.internship.tracker.dto.request.SubmitTaskRequest;
import com.internship.tracker.dto.request.UpdateTaskStatusRequest;
import com.internship.tracker.dto.response.TaskResponse;
import com.internship.tracker.exception.InvalidOperationException;
import com.internship.tracker.model.Task;
import com.internship.tracker.model.User;
import com.internship.tracker.model.enums.ReviewAction;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.model.enums.TaskStatus;
import com.internship.tracker.repository.ProjectRepository;
import com.internship.tracker.repository.TaskRepository;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    private static final String INTERN_ID = "intern-1";

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private MongoTemplate mongoTemplate;

    @InjectMocks
    private TaskService taskService;

    @BeforeEach
    void setUpAuthenticatedIntern() {
        User internUser = User.builder().id(INTERN_ID).fullName("Test Intern")
                .email("intern@test.com").role(Role.INTERN).active(true).build();
        UserPrincipal principal = new UserPrincipal(internUser);
        var auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void updateStatus_validTransition_todoToInProgress_succeedsAndBumpsProgress() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.TODO).progressPercentage(0).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse response = taskService.updateStatus("t1", new UpdateTaskStatusRequest(TaskStatus.IN_PROGRESS, null));

        assertThat(response.status()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(response.progressPercentage()).isEqualTo(1);
    }

    @Test
    void updateStatus_invalidTransition_todoToSubmitted_throwsInvalidOperation() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.TODO).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.updateStatus("t1", new UpdateTaskStatusRequest(TaskStatus.SUBMITTED, null)))
                .isInstanceOf(InvalidOperationException.class);
    }

    @Test
    void updateStatus_invalidTransition_completedToTodo_throwsInvalidOperation() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.COMPLETED).progressPercentage(100).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.updateStatus("t1", new UpdateTaskStatusRequest(TaskStatus.TODO, null)))
                .isInstanceOf(InvalidOperationException.class);
    }

    @Test
    void updateStatus_whenCallerIsNotAssignee_throwsAccessDenied() {
        Task task = Task.builder().id("t1").assignedInternId("someone-else").status(TaskStatus.TODO).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.updateStatus("t1", new UpdateTaskStatusRequest(TaskStatus.IN_PROGRESS, null)))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void submitTask_withNoLinksOrNotes_throwsInvalidOperation() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.IN_PROGRESS).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.submitTask("t1", new SubmitTaskRequest(null, null, "  ")))
                .isInstanceOf(InvalidOperationException.class);
    }

    @Test
    void submitTask_fromTodo_throwsInvalidOperation() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.TODO).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.submitTask("t1", new SubmitTaskRequest("https://x.com/repo", null, null)))
                .isInstanceOf(InvalidOperationException.class);
    }

    @Test
    void submitTask_fromInProgress_succeeds() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.IN_PROGRESS).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse response = taskService.submitTask("t1", new SubmitTaskRequest("https://x.com/repo", null, null));

        assertThat(response.status()).isEqualTo(TaskStatus.SUBMITTED);
        assertThat(response.submission().repositoryLink()).isEqualTo("https://x.com/repo");
    }

    @Test
    void reviewTask_whenNotSubmitted_throwsInvalidOperation() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.TODO).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.reviewTask("t1", new ReviewTaskRequest(ReviewAction.APPROVED, "ok")))
                .isInstanceOf(InvalidOperationException.class);
    }

    @Test
    void reviewTask_approved_setsCompletedAndFullProgress() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.SUBMITTED).progressPercentage(80).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse response = taskService.reviewTask("t1", new ReviewTaskRequest(ReviewAction.APPROVED, "Nice job"));

        assertThat(response.status()).isEqualTo(TaskStatus.COMPLETED);
        assertThat(response.progressPercentage()).isEqualTo(100);
        assertThat(response.feedbackHistory()).hasSize(1);
    }

    @Test
    void reviewTask_revisionRequested_setsRevisionRequired() {
        Task task = Task.builder().id("t1").assignedInternId(INTERN_ID).status(TaskStatus.SUBMITTED).progressPercentage(80).build();
        when(taskRepository.findById("t1")).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse response = taskService.reviewTask("t1", new ReviewTaskRequest(ReviewAction.REVISION_REQUESTED, "Needs work"));

        assertThat(response.status()).isEqualTo(TaskStatus.REVISION_REQUIRED);
        assertThat(response.progressPercentage()).isEqualTo(80);
    }

}

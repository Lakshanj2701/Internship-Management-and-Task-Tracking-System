package com.internship.tracker.config;

import com.internship.tracker.model.Project;
import com.internship.tracker.model.Task;
import com.internship.tracker.model.User;
import com.internship.tracker.model.WorkLog;
import com.internship.tracker.model.embedded.Feedback;
import com.internship.tracker.model.embedded.Submission;
import com.internship.tracker.model.enums.ProjectStatus;
import com.internship.tracker.model.enums.ReviewAction;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.model.enums.TaskPriority;
import com.internship.tracker.model.enums.TaskStatus;
import com.internship.tracker.repository.ProjectRepository;
import com.internship.tracker.repository.TaskRepository;
import com.internship.tracker.repository.UserRepository;
import com.internship.tracker.repository.WorkLogRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final WorkLogRepository workLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already contains users, skipping data seeding");
            return;
        }

        User admin = userRepository.save(User.builder()
                .fullName("System Administrator")
                .email("admin@internship.com")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .active(true)
                .build());

        User nimal = userRepository.save(User.builder()
                .fullName("Nimal Perera")
                .email("nimal@intern.com")
                .password(passwordEncoder.encode("Intern@123"))
                .role(Role.INTERN)
                .internId("IT21001234")
                .phone("0771234567")
                .university("University of Moratuwa")
                .startDate(LocalDate.now().minusMonths(1))
                .endDate(LocalDate.now().plusMonths(1))
                .active(true)
                .build());

        User kamala = userRepository.save(User.builder()
                .fullName("Kamala Silva")
                .email("kamala@intern.com")
                .password(passwordEncoder.encode("Intern@123"))
                .role(Role.INTERN)
                .internId("IT21001235")
                .phone("0772345678")
                .university("University of Colombo")
                .startDate(LocalDate.now().minusMonths(1))
                .endDate(LocalDate.now().plusMonths(1))
                .active(true)
                .build());

        userRepository.save(User.builder()
                .fullName("Sunil Fernando")
                .email("sunil@intern.com")
                .password(passwordEncoder.encode("Intern@123"))
                .role(Role.INTERN)
                .internId("IT21001236")
                .phone("0773456789")
                .university("University of Peradeniya")
                .startDate(LocalDate.now().minusMonths(2))
                .endDate(LocalDate.now().minusDays(5))
                .active(false)
                .build());

        Project portal = projectRepository.save(Project.builder()
                .name("Internship Portal Revamp")
                .description("Rebuild the internship management portal with a Spring Boot backend and React frontend")
                .technologies(List.of("Spring Boot", "MongoDB", "React"))
                .deadline(LocalDate.now().plusMonths(2))
                .status(ProjectStatus.ACTIVE)
                .assignedInternIds(List.of(nimal.getId(), kamala.getId()))
                .createdBy(admin.getId())
                .build());

        Project mobileApp = projectRepository.save(Project.builder()
                .name("Mobile App Prototype")
                .description("Build a proof-of-concept mobile app for the internship program")
                .technologies(List.of("React Native"))
                .deadline(LocalDate.now().plusMonths(3))
                .status(ProjectStatus.PLANNING)
                .assignedInternIds(List.of(nimal.getId()))
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Design database schema")
                .description("Design the MongoDB collections and document relationships")
                .projectId(portal.getId())
                .assignedInternId(nimal.getId())
                .priority(TaskPriority.HIGH)
                .status(TaskStatus.TODO)
                .deadline(LocalDate.now().plusDays(10))
                .progressPercentage(0)
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Write API documentation")
                .description("Document all REST endpoints using Swagger annotations")
                .projectId(mobileApp.getId())
                .assignedInternId(nimal.getId())
                .priority(TaskPriority.LOW)
                .status(TaskStatus.TODO)
                .deadline(LocalDate.now().plusDays(20))
                .progressPercentage(0)
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Implement login page")
                .description("Build the login screen with form validation")
                .projectId(portal.getId())
                .assignedInternId(kamala.getId())
                .priority(TaskPriority.MEDIUM)
                .status(TaskStatus.IN_PROGRESS)
                .deadline(LocalDate.now().plusDays(7))
                .progressPercentage(40)
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Set up CI pipeline")
                .description("Configure automated build and test pipeline")
                .projectId(portal.getId())
                .assignedInternId(nimal.getId())
                .priority(TaskPriority.CRITICAL)
                .status(TaskStatus.IN_PROGRESS)
                .deadline(LocalDate.now().minusDays(3))
                .progressPercentage(20)
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Build dashboard charts")
                .description("Add charts to the admin dashboard")
                .projectId(portal.getId())
                .assignedInternId(kamala.getId())
                .priority(TaskPriority.MEDIUM)
                .status(TaskStatus.SUBMITTED)
                .deadline(LocalDate.now().plusDays(5))
                .progressPercentage(90)
                .submission(Submission.builder()
                        .repositoryLink("https://github.com/example/portal-dashboard")
                        .notes("Charts implemented using Recharts")
                        .submittedAt(Instant.now().minusSeconds(3600))
                        .build())
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Create user profile page")
                .description("Build the intern profile view and edit form")
                .projectId(mobileApp.getId())
                .assignedInternId(nimal.getId())
                .priority(TaskPriority.MEDIUM)
                .status(TaskStatus.SUBMITTED)
                .deadline(LocalDate.now().plusDays(6))
                .progressPercentage(85)
                .submission(Submission.builder()
                        .repositoryLink("https://github.com/example/mobile-profile")
                        .submittedAt(Instant.now().minusSeconds(7200))
                        .build())
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Integrate payment gateway")
                .description("Integrate a sandbox payment gateway for premium features")
                .projectId(portal.getId())
                .assignedInternId(kamala.getId())
                .priority(TaskPriority.HIGH)
                .status(TaskStatus.REVISION_REQUIRED)
                .deadline(LocalDate.now().plusDays(12))
                .progressPercentage(60)
                .submission(Submission.builder()
                        .repositoryLink("https://github.com/example/portal-payments")
                        .notes("Initial integration complete")
                        .submittedAt(Instant.now().minusSeconds(86400))
                        .build())
                .feedbackHistory(List.of(Feedback.builder()
                        .comment("Please handle failed payment callbacks before resubmitting")
                        .action(ReviewAction.REVISION_REQUESTED)
                        .givenBy(admin.getId())
                        .givenByName(admin.getFullName())
                        .givenAt(Instant.now().minusSeconds(43200))
                        .build()))
                .createdBy(admin.getId())
                .build());

        taskRepository.save(Task.builder()
                .title("Set up project repository")
                .description("Initialise the Git repository with the base project structure")
                .projectId(portal.getId())
                .assignedInternId(nimal.getId())
                .priority(TaskPriority.LOW)
                .status(TaskStatus.COMPLETED)
                .deadline(LocalDate.now().minusDays(10))
                .progressPercentage(100)
                .submission(Submission.builder()
                        .repositoryLink("https://github.com/example/portal")
                        .submittedAt(Instant.now().minusSeconds(604800))
                        .build())
                .feedbackHistory(List.of(Feedback.builder()
                        .comment("Looks good, thanks for the clean setup")
                        .action(ReviewAction.APPROVED)
                        .givenBy(admin.getId())
                        .givenByName(admin.getFullName())
                        .givenAt(Instant.now().minusSeconds(518400))
                        .build()))
                .createdBy(admin.getId())
                .build());

        workLogRepository.save(WorkLog.builder()
                .internId(nimal.getId())
                .logDate(LocalDate.now().minusDays(1))
                .completedWork("Set up the project repository and CI skeleton")
                .currentWork("Designing the database schema")
                .challenges("Deciding between embedding and referencing for feedback history")
                .hoursWorked(6.5)
                .nextDayPlan("Finish schema design and start on the CI pipeline")
                .supervisorComment("Good progress, keep documenting your decisions")
                .reviewed(true)
                .build());

        workLogRepository.save(WorkLog.builder()
                .internId(nimal.getId())
                .logDate(LocalDate.now().minusDays(2))
                .completedWork("Explored MongoDB compound indexes")
                .currentWork("Reviewing project requirements")
                .hoursWorked(5.0)
                .nextDayPlan("Set up the repository structure")
                .reviewed(false)
                .build());

        workLogRepository.save(WorkLog.builder()
                .internId(kamala.getId())
                .logDate(LocalDate.now().minusDays(1))
                .completedWork("Implemented the login form UI")
                .currentWork("Wiring up form validation")
                .hoursWorked(7.0)
                .nextDayPlan("Connect the login form to the auth API")
                .supervisorComment("Nice attention to detail on the validation states")
                .reviewed(true)
                .build());

        workLogRepository.save(WorkLog.builder()
                .internId(kamala.getId())
                .logDate(LocalDate.now().minusDays(2))
                .completedWork("Researched charting libraries")
                .currentWork("Prototyping dashboard charts")
                .challenges("Large datasets slow down initial chart render")
                .hoursWorked(6.0)
                .nextDayPlan("Optimise chart data loading")
                .reviewed(false)
                .build());

        workLogRepository.save(WorkLog.builder()
                .internId(nimal.getId())
                .logDate(LocalDate.now())
                .completedWork("Finalised the database schema")
                .currentWork("Starting the CI pipeline configuration")
                .hoursWorked(4.5)
                .nextDayPlan("Continue CI pipeline setup")
                .reviewed(false)
                .build());

        log.info("=========================================================");
        log.info(" Seed data created. Sample login credentials:");
        log.info("   Admin  : admin@internship.com / Admin@123");
        log.info("   Intern : nimal@intern.com  / Intern@123 (active)");
        log.info("   Intern : kamala@intern.com / Intern@123 (active)");
        log.info("   Intern : sunil@intern.com  / Intern@123 (deactivated)");
        log.info("=========================================================");
    }

}

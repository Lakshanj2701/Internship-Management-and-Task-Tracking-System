package com.internship.tracker.service;

import com.internship.tracker.dto.request.CreateProjectRequest;
import com.internship.tracker.dto.request.UpdateProjectInternsRequest;
import com.internship.tracker.dto.request.UpdateProjectRequest;
import com.internship.tracker.dto.response.InternSummaryResponse;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.dto.response.ProjectResponse;
import com.internship.tracker.exception.InvalidOperationException;
import com.internship.tracker.exception.ResourceNotFoundException;
import com.internship.tracker.model.Project;
import com.internship.tracker.model.User;
import com.internship.tracker.model.enums.ProjectStatus;
import com.internship.tracker.model.enums.Role;
import com.internship.tracker.repository.ProjectRepository;
import com.internship.tracker.repository.TaskRepository;
import com.internship.tracker.repository.UserRepository;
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

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final MongoTemplate mongoTemplate;

    public ProjectResponse createProject(CreateProjectRequest request) {
        List<String> internIds = request.assignedInternIds() == null ? List.of() : request.assignedInternIds();
        validateActiveInterns(internIds);

        Project project = Project.builder()
                .name(request.name())
                .description(request.description())
                .technologies(request.technologies() == null ? List.of() : request.technologies())
                .deadline(request.deadline())
                .status(ProjectStatus.PLANNING)
                .assignedInternIds(internIds)
                .createdBy(SecurityUtils.getCurrentUserId())
                .build();

        return toResponse(projectRepository.save(project));
    }

    public PagedResponse<ProjectResponse> listProjects(ProjectStatus status, String search, Pageable pageable) {
        Criteria criteria = new Criteria();

        if (status != null) {
            criteria.and("status").is(status);
        }
        if (StringUtils.hasText(search)) {
            criteria.and("name").regex(search, "i");
        }

        Query query = Query.query(criteria).with(pageable);
        List<ProjectResponse> content = mongoTemplate.find(query, Project.class).stream()
                .map(this::toResponse)
                .toList();
        long total = mongoTemplate.count(Query.query(criteria), Project.class);

        Page<ProjectResponse> page = new PageImpl<>(content, pageable, total);
        return PagedResponse.of(page);
    }

    public List<ProjectResponse> listMyProjects(String internId) {
        return projectRepository.findByAssignedInternIdsContaining(internId).stream()
                .map(this::toResponse)
                .toList();
    }

    public ProjectResponse getProject(String id) {
        Project project = getProjectEntity(id);
        if (!SecurityUtils.isAdmin() && !project.getAssignedInternIds().contains(SecurityUtils.getCurrentUserId())) {
            throw new AccessDeniedException("You are not assigned to this project");
        }
        return toResponse(project);
    }

    public ProjectResponse updateProject(String id, UpdateProjectRequest request) {
        Project project = getProjectEntity(id);
        project.setName(request.name());
        project.setDescription(request.description());
        project.setTechnologies(request.technologies() == null ? List.of() : request.technologies());
        project.setDeadline(request.deadline());
        project.setStatus(request.status());
        return toResponse(projectRepository.save(project));
    }

    public ProjectResponse updateAssignedInterns(String id, UpdateProjectInternsRequest request) {
        Project project = getProjectEntity(id);
        validateActiveInterns(request.internIds());
        project.setAssignedInternIds(request.internIds());
        return toResponse(projectRepository.save(project));
    }

    public void deleteProject(String id) {
        Project project = getProjectEntity(id);
        if (taskRepository.existsByProjectId(project.getId())) {
            throw new InvalidOperationException("Cannot delete a project that has tasks");
        }
        projectRepository.delete(project);
    }

    private void validateActiveInterns(List<String> internIds) {
        if (internIds.isEmpty()) {
            return;
        }
        List<User> users = userRepository.findByIdIn(internIds);
        if (users.size() != internIds.size()) {
            throw new ResourceNotFoundException("One or more intern ids do not exist");
        }
        boolean allValid = users.stream().allMatch(u -> u.getRole() == Role.INTERN && u.isActive());
        if (!allValid) {
            throw new InvalidOperationException("Interns must be active and hold the INTERN role to be assigned");
        }
    }

    private Project getProjectEntity(String id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
    }

    private ProjectResponse toResponse(Project project) {
        List<InternSummaryResponse> interns = userRepository.findByIdIn(project.getAssignedInternIds()).stream()
                .map(InternSummaryResponse::from)
                .toList();
        return ProjectResponse.from(project, interns);
    }

}

package com.internship.tracker.repository;

import com.internship.tracker.model.Project;
import com.internship.tracker.model.enums.ProjectStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProjectRepository extends MongoRepository<Project, String> {

    List<Project> findByAssignedInternIdsContaining(String internId);

    long countByStatus(ProjectStatus status);

}

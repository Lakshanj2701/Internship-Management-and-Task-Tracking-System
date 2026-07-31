package com.internship.tracker.repository;

import com.internship.tracker.model.Task;
import com.internship.tracker.model.enums.TaskStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TaskRepository extends MongoRepository<Task, String> {

    List<Task> findByAssignedInternId(String internId);

    List<Task> findByProjectId(String projectId);

    boolean existsByProjectId(String projectId);

    long countByAssignedInternIdAndStatusIn(String internId, List<TaskStatus> statuses);

    long countByStatusIn(List<TaskStatus> statuses);

    long countByStatus(TaskStatus status);

}

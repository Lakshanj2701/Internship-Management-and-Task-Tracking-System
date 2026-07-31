package com.internship.tracker.repository;

import com.internship.tracker.model.WorkLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WorkLogRepository extends MongoRepository<WorkLog, String> {

    Optional<WorkLog> findByInternIdAndLogDate(String internId, LocalDate logDate);

    boolean existsByInternIdAndLogDate(String internId, LocalDate logDate);

    List<WorkLog> findByInternIdAndLogDateBetween(String internId, LocalDate from, LocalDate to);

    long countByReviewedFalse();

}

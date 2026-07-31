package com.internship.tracker.service;

import com.internship.tracker.dto.request.CreateWorkLogRequest;
import com.internship.tracker.dto.request.UpdateWorkLogRequest;
import com.internship.tracker.dto.request.WorkLogCommentRequest;
import com.internship.tracker.dto.response.PagedResponse;
import com.internship.tracker.dto.response.WorkLogResponse;
import com.internship.tracker.exception.DuplicateResourceException;
import com.internship.tracker.exception.InvalidOperationException;
import com.internship.tracker.exception.ResourceNotFoundException;
import com.internship.tracker.model.WorkLog;
import com.internship.tracker.repository.WorkLogRepository;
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

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WorkLogService {

    private final WorkLogRepository workLogRepository;
    private final MongoTemplate mongoTemplate;

    public WorkLogResponse createWorkLog(String internId, CreateWorkLogRequest request) {
        if (workLogRepository.existsByInternIdAndLogDate(internId, request.logDate())) {
            throw new DuplicateResourceException("A work log already exists for " + request.logDate());
        }

        WorkLog workLog = WorkLog.builder()
                .internId(internId)
                .logDate(request.logDate())
                .completedWork(request.completedWork())
                .currentWork(request.currentWork())
                .challenges(request.challenges())
                .hoursWorked(request.hoursWorked())
                .nextDayPlan(request.nextDayPlan())
                .reviewed(false)
                .build();

        return WorkLogResponse.from(workLogRepository.save(workLog));
    }

    public PagedResponse<WorkLogResponse> listMy(String internId, LocalDate from, LocalDate to, Pageable pageable) {
        Criteria criteria = Criteria.where("internId").is(internId);
        applyDateRange(criteria, from, to);
        return search(criteria, pageable);
    }

    public PagedResponse<WorkLogResponse> listAll(String internId, LocalDate from, LocalDate to, Boolean reviewed, Pageable pageable) {
        Criteria criteria = new Criteria();
        if (internId != null && !internId.isBlank()) {
            criteria.and("internId").is(internId);
        }
        if (reviewed != null) {
            criteria.and("reviewed").is(reviewed);
        }
        applyDateRange(criteria, from, to);
        return search(criteria, pageable);
    }

    public WorkLogResponse getWorkLog(String id) {
        WorkLog workLog = getEntity(id);
        if (!SecurityUtils.isAdmin() && !workLog.getInternId().equals(SecurityUtils.getCurrentUserId())) {
            throw new AccessDeniedException("You do not own this work log");
        }
        return WorkLogResponse.from(workLog);
    }

    public WorkLogResponse updateWorkLog(String id, String internId, UpdateWorkLogRequest request) {
        WorkLog workLog = getEntity(id);
        if (!workLog.getInternId().equals(internId)) {
            throw new AccessDeniedException("You do not own this work log");
        }
        if (workLog.isReviewed()) {
            throw new InvalidOperationException("Cannot edit a work log that has already been reviewed");
        }

        workLog.setCompletedWork(request.completedWork());
        workLog.setCurrentWork(request.currentWork());
        workLog.setChallenges(request.challenges());
        workLog.setHoursWorked(request.hoursWorked());
        workLog.setNextDayPlan(request.nextDayPlan());
        return WorkLogResponse.from(workLogRepository.save(workLog));
    }

    public WorkLogResponse addComment(String id, WorkLogCommentRequest request) {
        WorkLog workLog = getEntity(id);
        workLog.setSupervisorComment(request.comment());
        workLog.setReviewed(true);
        return WorkLogResponse.from(workLogRepository.save(workLog));
    }

    private void applyDateRange(Criteria criteria, LocalDate from, LocalDate to) {
        if (from != null && to != null) {
            criteria.and("logDate").gte(from).lte(to);
        } else if (from != null) {
            criteria.and("logDate").gte(from);
        } else if (to != null) {
            criteria.and("logDate").lte(to);
        }
    }

    private PagedResponse<WorkLogResponse> search(Criteria criteria, Pageable pageable) {
        Query query = Query.query(criteria).with(pageable);
        List<WorkLogResponse> content = mongoTemplate.find(query, WorkLog.class).stream()
                .map(WorkLogResponse::from)
                .toList();
        long total = mongoTemplate.count(Query.query(criteria), WorkLog.class);

        Page<WorkLogResponse> page = new PageImpl<>(content, pageable, total);
        return PagedResponse.of(page);
    }

    private WorkLog getEntity(String id) {
        return workLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Work log not found with id: " + id));
    }

}

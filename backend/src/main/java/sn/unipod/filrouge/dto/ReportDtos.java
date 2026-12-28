package sn.unipod.filrouge.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class ReportDtos {

    public record TaskDto(
            Long id,
            String label,
            boolean completed,
            Integer sortOrder
    ) {}

    public record AttendanceDto(
            Long id,
            Long userId,
            String fullName,
            boolean present
    ) {}

    public record BlockerDto(
            Long id,
            Long reportId,
            Long projectId,
            String projectCode,
            String projectTitle,
            LocalDate reportDate,
            String description,
            String severity,
            String status,
            Instant resolvedAt,
            Instant createdAt
    ) {}

    public record AttachmentDto(
            Long id,
            String originalName,
            String contentType,
            Long fileSize,
            String caption,
            String downloadUrl,
            Instant uploadedAt
    ) {}

    public record DailyReportRequest(
            Long reportId,
            @NotNull Long projectId,
            Long exerciseId,
            @NotNull LocalDate reportDate,
            @NotNull @Min(0) @Max(100) Integer progressPercent,
            String nextSteps,
            String notes,
            List<TaskInput> tasks,
            List<AttendanceInput> attendances,
            List<BlockerInput> blockers
    ) {}

    public record TaskInput(
            String label,
            boolean completed
    ) {}

    public record AttendanceInput(
            Long userId,
            boolean present
    ) {}

    public record BlockerInput(
            Long id,
            String description,
            String severity,
            String status
    ) {}

    public record DailyReportResponse(
            Long id,
            Long projectId,
            String projectCode,
            String projectTitle,
            Long authorId,
            String authorName,
            Long exerciseId,
            String exerciseCode,
            String exerciseTitle,
            LocalDate reportDate,
            Integer progressPercent,
            String nextSteps,
            String notes,
            List<TaskDto> tasks,
            List<AttendanceDto> attendances,
            List<BlockerDto> blockers,
            List<AttachmentDto> attachments,
            Instant createdAt,
            Instant updatedAt
    ) {}
}

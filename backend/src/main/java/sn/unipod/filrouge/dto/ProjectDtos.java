package sn.unipod.filrouge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public class ProjectDtos {

    public record ArchitectureBlockDto(
            String num,
            String title,
            String detail
    ) {}

    public record HighlightSpecDto(
            String label,
            String value
    ) {}

    public record PdfInfoDto(
            String url,
            String fileName,
            String title,
            String pages,
            String meta
    ) {}

    public record ExerciseResponse(
            Long id,
            Integer orderIndex,
            String code,
            String title,
            String objective,
            String deliverable
    ) {}

    public record ProjectResponse(
            Long id,
            String code,
            String title,
            String description,
            Integer progressPercent,
            Integer displayOrder,
            String category,
            String badge,
            String photoUrl,
            PdfInfoDto pdf,
            List<String> tags,
            List<ArchitectureBlockDto> architecture,
            List<HighlightSpecDto> highlights,
            List<String> controls,
            boolean active,
            int memberCount,
            String chiefName,
            Long chiefId,
            List<ExerciseResponse> exercises
    ) {}

    public record ProjectUpsertRequest(
            @NotBlank @Size(max = 16) String code,
            @NotBlank @Size(max = 160) String title,
            String description,
            Integer displayOrder,
            String category,
            String badge,
            String photoUrl,
            PdfInfoDto pdf,
            List<String> tags,
            List<ArchitectureBlockDto> architecture,
            List<HighlightSpecDto> highlights,
            List<String> controls,
            Boolean active
    ) {}

    public record ExerciseUpsertRequest(
            Integer orderIndex,
            @NotBlank @Size(max = 24) String code,
            @NotBlank @Size(max = 200) String title,
            String objective,
            String deliverable
    ) {}

    public record AnnouncementDto(
            Long id,
            String title,
            String content,
            String category,
            boolean pinned,
            boolean publicVisible,
            String authorName,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record AnnouncementUpsertRequest(
            @NotBlank @Size(max = 180) String title,
            @NotBlank String content,
            String category,
            Boolean pinned,
            Boolean publicVisible
    ) {}

    public record DashboardResponse(
            List<ProjectResponse> projects,
            List<ReportDtos.DailyReportResponse> recentReports,
            List<ReportDtos.BlockerDto> openBlockers,
            List<AnnouncementDto> announcements
    ) {}
}

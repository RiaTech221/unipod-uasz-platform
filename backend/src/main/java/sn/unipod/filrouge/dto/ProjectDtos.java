package sn.unipod.filrouge.dto;

import java.util.List;

public class ProjectDtos {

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
            int memberCount,
            String chiefName,
            Long chiefId,
            List<ExerciseResponse> exercises
    ) {}

    public record DashboardResponse(
            List<ProjectResponse> projects,
            List<ReportDtos.DailyReportResponse> recentReports,
            List<ReportDtos.BlockerDto> openBlockers
    ) {}
}

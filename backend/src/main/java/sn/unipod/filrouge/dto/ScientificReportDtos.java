package sn.unipod.filrouge.dto;

import java.time.Instant;
import java.util.List;

public class ScientificReportDtos {

    public record ScientificReportResponse(
            Long id,
            Long projectId,
            String projectCode,
            String projectTitle,
            Integer progressPercent,
            String title,
            String authorsText,
            String abstractText,
            String introductionText,
            String methodsText,
            String resultsText,
            String discussionText,
            String conclusionText,
            String referencesText,
            boolean published,
            Instant publishedAt,
            Instant updatedAt,
            List<ReportDtos.AttachmentDto> attachments
    ) {}

    public record PublicProjectCard(
            Long projectId,
            String projectCode,
            String projectTitle,
            String description,
            Integer progressPercent,
            int memberCount,
            boolean published,
            String articleTitle,
            String abstractText,
            Instant publishedAt
    ) {}

    public record ScientificReportUpdateRequest(
            String title,
            String authorsText,
            String abstractText,
            String introductionText,
            String methodsText,
            String resultsText,
            String discussionText,
            String conclusionText,
            String referencesText,
            Boolean published
    ) {}
}

package sn.unipod.filrouge.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class ParticipantDtos {

    public record ParticipantResponse(
            Long id,
            String firstName,
            String lastName,
            String phone,
            String email,
            boolean emailGenerated,
            String generatedPasswordPlain,
            String role,
            Long projectId,
            String projectCode,
            String projectTitle
    ) {}

    public record CreateParticipantRequest(
            @NotBlank String firstName,
            @NotBlank String lastName,
            String phone,
            String email,
            String projectCode // "P1", "P2" ou null/vide
    ) {}

    public record UpdateParticipantRequest(
            @NotBlank String firstName,
            @NotBlank String lastName,
            String phone,
            String email,
            String projectCode
    ) {}

    public record CsvImportResult(
            int importedCount,
            int skippedCount,
            List<String> errors
    ) {}
}

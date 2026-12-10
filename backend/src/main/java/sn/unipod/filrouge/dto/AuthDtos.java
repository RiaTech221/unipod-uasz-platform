package sn.unipod.filrouge.dto;

import jakarta.validation.constraints.NotBlank;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank String email,
            @NotBlank String password
    ) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank String newPassword
    ) {}

    public record UserSummary(
            Long id,
            String firstName,
            String lastName,
            String phone,
            String email,
            boolean emailGenerated,
            String role,
            Long projectId,
            String projectCode,
            String projectTitle
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}
}

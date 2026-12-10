package sn.unipod.filrouge.controller;

import jakarta.validation.Valid;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import sn.unipod.filrouge.dto.AuthDtos.*;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.security.JwtService;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            JwtService jwtService,
            PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim(), req.password())
        );
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user));
    }

    @GetMapping("/me")
    public UserSummary me(@AuthenticationPrincipal UserDetails principal) {
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
        return toSummary(user);
    }

    @PostMapping("/change-password")
    public Map<String, String> changePassword(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ChangePasswordRequest req) {
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));

        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Mot de passe actuel incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setGeneratedPasswordPlain(null);
        userRepository.save(user);
        return Map.of("message", "Mot de passe mis à jour avec succès");
    }

    private UserSummary toSummary(User u) {
        return new UserSummary(
                u.getId(),
                u.getFirstName(),
                u.getLastName(),
                u.getPhone(),
                u.getEmail(),
                u.isEmailGenerated(),
                u.getRole().name(),
                u.getProject() != null ? u.getProject().getId() : null,
                u.getProject() != null ? u.getProject().getCode() : null,
                u.getProject() != null ? u.getProject().getTitle() : null
        );
    }
}

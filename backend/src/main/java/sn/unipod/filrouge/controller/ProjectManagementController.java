package sn.unipod.filrouge.controller;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ProjectDtos.*;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.service.ProjectManagementService;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProjectManagementController {

    private final ProjectManagementService projectManagementService;
    private final UserRepository userRepository;

    public ProjectManagementController(
            ProjectManagementService projectManagementService,
            UserRepository userRepository) {
        this.projectManagementService = projectManagementService;
        this.userRepository = userRepository;
    }

    @GetMapping("/public/catalog")
    public List<ProjectResponse> publicCatalog() {
        return projectManagementService.listAllProjects(false);
    }

    @GetMapping("/projects/{code}")
    public ProjectResponse getProject(@PathVariable String code) {
        return projectManagementService.getProjectByCode(code);
    }

    @PostMapping("/projects")
    public ProjectResponse createProject(
            @Valid @RequestBody ProjectUpsertRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return projectManagementService.createProject(req, getCurrentUser(principal));
    }

    @PutMapping("/projects/{code}")
    public ProjectResponse updateProject(
            @PathVariable String code,
            @Valid @RequestBody ProjectUpsertRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return projectManagementService.updateProject(code, req, getCurrentUser(principal));
    }

    @PatchMapping("/projects/{code}/active")
    public ProjectResponse toggleProjectActive(
            @PathVariable String code,
            @RequestParam("active") boolean active,
            @AuthenticationPrincipal UserDetails principal) {
        return projectManagementService.setProjectActive(code, active, getCurrentUser(principal));
    }

    @PostMapping("/projects/{code}/exercises")
    public ExerciseResponse addExercise(
            @PathVariable String code,
            @Valid @RequestBody ExerciseUpsertRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return projectManagementService.addExercise(code, req, getCurrentUser(principal));
    }

    @PutMapping("/projects/{code}/exercises/{exerciseId}")
    public ExerciseResponse updateExercise(
            @PathVariable String code,
            @PathVariable Long exerciseId,
            @Valid @RequestBody ExerciseUpsertRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return projectManagementService.updateExercise(code, exerciseId, req, getCurrentUser(principal));
    }

    @DeleteMapping("/projects/{code}/exercises/{exerciseId}")
    public void deleteExercise(
            @PathVariable String code,
            @PathVariable Long exerciseId,
            @AuthenticationPrincipal UserDetails principal) {
        projectManagementService.deleteExercise(code, exerciseId, getCurrentUser(principal));
    }

    @PostMapping("/projects/{code}/media")
    public ProjectResponse uploadMedia(
            @PathVariable String code,
            @RequestParam(value = "kind", defaultValue = "photo") String kind,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails principal) throws IOException {
        return projectManagementService.uploadProjectMedia(code, kind, file, getCurrentUser(principal));
    }

    private User getCurrentUser(UserDetails principal) {
        return userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
    }
}

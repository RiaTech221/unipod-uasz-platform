package sn.unipod.filrouge.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ParticipantDtos.*;
import sn.unipod.filrouge.model.Project;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.repository.ProjectRepository;
import sn.unipod.filrouge.repository.UserRepository;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ParticipantService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final PasswordEncoder passwordEncoder;
    private final CredentialGeneratorService credentialGenerator;

    public ParticipantService(
            UserRepository userRepository,
            ProjectRepository projectRepository,
            PasswordEncoder passwordEncoder,
            CredentialGeneratorService credentialGenerator) {
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.passwordEncoder = passwordEncoder;
        this.credentialGenerator = credentialGenerator;
    }

    @Transactional(readOnly = true)
    public List<ParticipantResponse> listParticipants() {
        return userRepository.findByRoleNotOrderByLastNameAscFirstNameAsc(Role.ADMIN)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ParticipantResponse changeGroup(Long id, String projectCode) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Participant introuvable"));
        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Impossible de modifier le groupe de l'administrateur");
        }
        Project newProject = resolveProject(projectCode);
        Project oldProject = user.getProject();
        if (user.getRole() == Role.CHEF_GROUPE &&
                (newProject == null || (oldProject != null && !oldProject.getId().equals(newProject.getId())))) {
            user.setRole(Role.MEMBRE);
        }
        user.setProject(newProject);
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public ParticipantResponse createParticipant(CreateParticipantRequest req) {
        User user = new User();
        user.setFirstName(req.firstName().trim());
        user.setLastName(req.lastName().trim());
        user.setPhone(blankToNull(req.phone()));

        String email = blankToNull(req.email());
        if (email == null) {
            email = credentialGenerator.generateUniqueEmail(user.getFirstName(), user.getLastName());
            user.setEmailGenerated(true);
        } else {
            if (userRepository.existsByEmailIgnoreCase(email)) {
                throw new IllegalArgumentException("Un compte existe déjà avec l'email : " + email);
            }
            user.setEmailGenerated(false);
        }
        user.setEmail(email);

        String plainPass = credentialGenerator.generateInitialPassword();
        user.setPasswordHash(passwordEncoder.encode(plainPass));
        user.setGeneratedPasswordPlain(plainPass);
        user.setRole(Role.MEMBRE);
        user.setProject(resolveProject(req.projectCode()));

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public ParticipantResponse updateParticipant(Long id, UpdateParticipantRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Participant introuvable"));
        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Impossible de modifier le compte administrateur ici");
        }

        user.setFirstName(req.firstName().trim());
        user.setLastName(req.lastName().trim());
        user.setPhone(blankToNull(req.phone()));

        String newEmail = blankToNull(req.email());
        if (newEmail != null && !newEmail.equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmailIgnoreCase(newEmail)) {
                throw new IllegalArgumentException("Cet email est déjà utilisé : " + newEmail);
            }
            user.setEmail(newEmail);
            user.setEmailGenerated(false);
        }

        Project newProject = resolveProject(req.projectCode());
        Project oldProject = user.getProject();
        if (user.getRole() == Role.CHEF_GROUPE &&
                (newProject == null || (oldProject != null && !oldProject.getId().equals(newProject.getId())))) {
            user.setRole(Role.MEMBRE);
        }
        user.setProject(newProject);

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void deleteParticipant(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Participant introuvable"));
        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Impossible de supprimer l'administrateur");
        }
        userRepository.delete(user);
    }

    @Transactional
    public ParticipantResponse assignChief(Long participantId) {
        User target = userRepository.findById(participantId)
                .orElseThrow(() -> new IllegalArgumentException("Participant introuvable"));
        if (target.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("L'administrateur ne peut pas être chef de groupe");
        }
        Project project = target.getProject();
        if (project == null) {
            throw new IllegalArgumentException("Le participant doit d'abord être affecté à un groupe (P1 ou P2)");
        }

        // Règle stricte d'un seul chef par groupe : rétrograder l'ancien chef s'il existe
        userRepository.findByProjectIdAndRole(project.getId(), Role.CHEF_GROUPE)
                .ifPresent(existingChief -> {
                    if (!existingChief.getId().equals(target.getId())) {
                        existingChief.setRole(Role.MEMBRE);
                        userRepository.save(existingChief);
                    }
                });

        target.setRole(Role.CHEF_GROUPE);
        return toResponse(userRepository.save(target));
    }

    @Transactional
    public ParticipantResponse removeChief(Long participantId) {
        User target = userRepository.findById(participantId)
                .orElseThrow(() -> new IllegalArgumentException("Participant introuvable"));
        if (target.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Impossible de modifier le rôle administrateur");
        }
        target.setRole(Role.MEMBRE);
        return toResponse(userRepository.save(target));
    }

    @Transactional
    public List<ParticipantResponse> autoBalanceUnassigned() {
        List<Project> projects = projectRepository.findAll().stream()
                .sorted(Comparator.comparing(Project::getCode))
                .toList();
        if (projects.size() < 2) {
            throw new IllegalStateException("Les projets P1 et P2 doivent exister");
        }

        List<User> unassigned = userRepository.findByProjectIsNullAndRoleNot(Role.ADMIN);
        for (User u : unassigned) {
            Project smallest = projects.stream()
                    .min(Comparator.comparingLong(p -> userRepository.countByProjectId(p.getId())))
                    .orElse(projects.get(0));
            u.setProject(smallest);
            userRepository.save(u);
        }
        return listParticipants();
    }

    @Transactional
    public CsvImportResult importCsv(MultipartFile file) throws IOException {
        int imported = 0;
        int skipped = 0;
        List<String> errors = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            int lineNum = 0;
            while ((line = reader.readLine()) != null) {
                lineNum++;
                String trimmed = line.trim();
                if (trimmed.isEmpty()) continue;

                String sep = trimmed.contains(";") ? ";" : ",";
                String[] parts = trimmed.split(sep, -1);

                // Ignorer l'en-tête éventuel
                if (lineNum == 1 && (parts[0].toLowerCase().contains("nom") || parts[0].toLowerCase().contains("last"))) {
                    continue;
                }

                if (parts.length < 2) {
                    skipped++;
                    errors.add("Ligne " + lineNum + " : au moins Nom et Prénom requis");
                    continue;
                }

                String lastName = parts[0].trim();
                String firstName = parts[1].trim();
                String phone = parts.length > 2 ? parts[2].trim() : null;
                String email = parts.length > 3 ? parts[3].trim() : null;
                String projectCode = parts.length > 4 ? parts[4].trim() : null;

                if (lastName.isEmpty() || firstName.isEmpty()) {
                    skipped++;
                    errors.add("Ligne " + lineNum + " : Nom ou Prénom vide");
                    continue;
                }

                try {
                    createParticipant(new CreateParticipantRequest(firstName, lastName, phone, email, projectCode));
                    imported++;
                } catch (Exception e) {
                    skipped++;
                    errors.add("Ligne " + lineNum + " : " + e.getMessage());
                }
            }
        }
        return new CsvImportResult(imported, skipped, errors);
    }

    private Project resolveProject(String projectCode) {
        String code = blankToNull(projectCode);
        if (code == null || code.equalsIgnoreCase("NON_AFFECTE") || code.equalsIgnoreCase("NONE")) {
            return null;
        }
        return projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet inconnu : " + code));
    }

    private String blankToNull(String val) {
        if (val == null || val.trim().isEmpty()) return null;
        return val.trim();
    }

    public ParticipantResponse toResponse(User u) {
        return new ParticipantResponse(
                u.getId(),
                u.getFirstName(),
                u.getLastName(),
                u.getPhone(),
                u.getEmail(),
                u.isEmailGenerated(),
                u.getGeneratedPasswordPlain(),
                u.getRole().name(),
                u.getProject() != null ? u.getProject().getId() : null,
                u.getProject() != null ? u.getProject().getCode() : null,
                u.getProject() != null ? u.getProject().getTitle() : null
        );
    }
}

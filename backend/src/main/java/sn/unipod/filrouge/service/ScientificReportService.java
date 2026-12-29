package sn.unipod.filrouge.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ReportDtos.AttachmentDto;
import sn.unipod.filrouge.dto.ScientificReportDtos.*;
import sn.unipod.filrouge.model.*;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.repository.*;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ScientificReportService {

    private final ScientificReportRepository scientificReportRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ExerciseRepository exerciseRepository;
    private final DailyReportRepository dailyReportRepository;
    private final BlockerRepository blockerRepository;
    private final AttachmentRepository attachmentRepository;
    private final AttachmentContentRepository attachmentContentRepository;
    private final ReportService reportService;
    private final StorageService storageService;
    private final ProjectSpecMapper specMapper;

    public ScientificReportService(
            ScientificReportRepository scientificReportRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ExerciseRepository exerciseRepository,
            DailyReportRepository dailyReportRepository,
            BlockerRepository blockerRepository,
            AttachmentRepository attachmentRepository,
            AttachmentContentRepository attachmentContentRepository,
            ReportService reportService,
            StorageService storageService,
            ProjectSpecMapper specMapper) {
        this.scientificReportRepository = scientificReportRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.exerciseRepository = exerciseRepository;
        this.dailyReportRepository = dailyReportRepository;
        this.blockerRepository = blockerRepository;
        this.attachmentRepository = attachmentRepository;
        this.attachmentContentRepository = attachmentContentRepository;
        this.reportService = reportService;
        this.storageService = storageService;
        this.specMapper = specMapper;
    }

    @Transactional
    public ScientificReportResponse getOrCreateByProjectCode(String code) {
        Project project = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));
        ScientificReport sr = scientificReportRepository.findByProjectId(project.getId())
                .orElseGet(() -> createDefaultReport(project));
        return toResponse(sr);
    }

    @Transactional
    public ScientificReportResponse prefillFromDailyReports(String code, User currentUser) {
        Project project = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));
        checkEditPermission(project, currentUser);

        ScientificReport sr = scientificReportRepository.findByProjectId(project.getId())
                .orElseGet(() -> createDefaultReport(project));

        // Mettre à jour la liste des auteurs avec les membres actuels du groupe
        sr.setAuthorsText(buildAuthorsText(project));

        List<Exercise> exercises = exerciseRepository.findByProjectIdOrderByOrderIndexAsc(project.getId());
        List<DailyReport> reports = dailyReportRepository.findByProjectIdOrderByReportDateDesc(project.getId());
        List<Blocker> blockers = blockerRepository.findByProjectIdOrderByCreatedAtDesc(project.getId());

        // Agrégation Matériel et méthodes
        StringBuilder methods = new StringBuilder();
        methods.append("### 1. Plan d'exercices et démarche CAO (Fusion 360)\n\n");
        for (Exercise ex : exercises) {
            methods.append("- **").append(ex.getCode()).append(" — ").append(ex.getTitle()).append("**");
            if (ex.getDeliverable() != null && !ex.getDeliverable().isBlank()) {
                methods.append(" (*Livrable : ").append(ex.getDeliverable()).append("*)");
            }
            methods.append("\n");
        }

        if (!reports.isEmpty()) {
            methods.append("\n### 2. Journal des activités techniques réalisées\n\n");
            // Ordre chronologique
            List<DailyReport> chrono = new ArrayList<>(reports);
            java.util.Collections.reverse(chrono);
            for (DailyReport r : chrono) {
                methods.append("**Séance du ").append(r.getReportDate()).append("**");
                if (r.getExercise() != null) {
                    methods.append(" (").append(r.getExercise().getCode()).append(" : ").append(r.getExercise().getTitle()).append(")");
                }
                methods.append(" — Avancement : ").append(r.getProgressPercent()).append("%\n");
                for (ReportTask t : r.getTasks()) {
                    if (t.isCompleted()) {
                        methods.append("  - [x] ").append(t.getLabel()).append("\n");
                    }
                }
                if (r.getNotes() != null && !r.getNotes().isBlank()) {
                    methods.append("  - *Notes d'atelier :* ").append(r.getNotes()).append("\n");
                }
                methods.append("\n");
            }
        }
        sr.setMethodsText(methods.toString().trim());

        // Agrégation Discussion (limites & blocages rencontrés)
        StringBuilder discussion = new StringBuilder();
        discussion.append("### Analyse des difficultés et blocages rencontrés\n\n");
        if (blockers.isEmpty()) {
            discussion.append("Aucun blocage majeur n'a été consigné dans les rapports quotidiens. Les tolérances mécaniques et l'intégration des composants devront être validées lors des essais physiques.\n");
        } else {
            for (Blocker b : blockers) {
                discussion.append("- **[").append(b.getSeverity().name()).append(" | ").append(b.getStatus().name()).append("]** ")
                        .append("(").append(b.getReport().getReportDate()).append(") : ")
                        .append(b.getDescription()).append("\n");
            }
            discussion.append("\n### Limites du prototype et pistes d'amélioration\n\n")
                    .append("Les blocages identifiés ci-dessus mettent en évidence les contraintes d'ajustement mécanique, de passage de câbles et de disponibilité des composants mesurés au pied à coulisse.\n");
        }
        sr.setDiscussionText(discussion.toString().trim());
        sr.setUpdatedAt(Instant.now());

        return toResponse(scientificReportRepository.save(sr));
    }

    @Transactional
    public ScientificReportResponse updateReport(String code, ScientificReportUpdateRequest req, User currentUser) {
        Project project = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));
        checkEditPermission(project, currentUser);

        ScientificReport sr = scientificReportRepository.findByProjectId(project.getId())
                .orElseGet(() -> createDefaultReport(project));

        if (req.title() != null) sr.setTitle(req.title());
        if (req.authorsText() != null) sr.setAuthorsText(req.authorsText());
        if (req.abstractText() != null) sr.setAbstractText(req.abstractText());
        if (req.introductionText() != null) sr.setIntroductionText(req.introductionText());
        if (req.methodsText() != null) sr.setMethodsText(req.methodsText());
        if (req.resultsText() != null) sr.setResultsText(req.resultsText());
        if (req.discussionText() != null) sr.setDiscussionText(req.discussionText());
        if (req.conclusionText() != null) sr.setConclusionText(req.conclusionText());
        if (req.referencesText() != null) sr.setReferencesText(req.referencesText());
        if (req.published() != null) {
            sr.setPublished(req.published());
            if (req.published() && sr.getPublishedAt() == null) {
                sr.setPublishedAt(Instant.now());
            }
        }
        sr.setUpdatedAt(Instant.now());

        return toResponse(scientificReportRepository.save(sr));
    }

    @Transactional
    public AttachmentDto attachToScientificReport(String code, MultipartFile file, String caption, User currentUser) throws IOException {
        Project project = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));
        checkEditPermission(project, currentUser);

        ScientificReport sr = scientificReportRepository.findByProjectId(project.getId())
                .orElseGet(() -> createDefaultReport(project));

        StorageService.PreparedFile prepared = storageService.prepareForDatabase(file);
        Attachment att = new Attachment();
        att.setScientificReport(sr);
        att.setFileName(prepared.fileName());
        att.setOriginalName(prepared.originalName());
        att.setContentType(prepared.contentType());
        att.setFileSize(prepared.fileSize());
        att.setStoragePath(prepared.storagePath());
        att.setCaption(caption);

        Attachment saved = attachmentRepository.save(att);
        attachmentContentRepository.save(new AttachmentContent(saved.getId(), prepared.bytes()));
        return reportService.toAttachmentDto(saved);
    }

    @Transactional(readOnly = true)
    public ScientificReportResponse getPublicByProjectCode(String code) {
        ScientificReport sr = scientificReportRepository.findByProjectCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Publication introuvable pour le projet : " + code));
        if (!sr.isPublished()) {
            throw new IllegalStateException("La restitution de ce projet n'est pas encore publiée");
        }
        return toResponse(sr);
    }

    @Transactional(readOnly = true)
    public List<ScientificReportResponse> listPublicPublished() {
        return scientificReportRepository.findAll().stream()
                .filter(ScientificReport::isPublished)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PublicProjectCard> listPublicOverview() {
        return projectRepository.findAll().stream()
                .filter(Project::isActive)
                .sorted(java.util.Comparator.comparing(Project::getDisplayOrder, java.util.Comparator.nullsLast(Integer::compareTo))
                        .thenComparing(Project::getCode))
                .map(p -> {
                    ScientificReport sr = scientificReportRepository.findByProjectId(p.getId()).orElse(null);
                    int members = (int) userRepository.countByProjectId(p.getId());
                    User chief = userRepository.findByProjectIdAndRole(p.getId(), Role.CHEF_GROUPE).orElse(null);
                    List<sn.unipod.filrouge.dto.ProjectDtos.ExerciseResponse> exercises =
                            exerciseRepository.findByProjectIdOrderByOrderIndexAsc(p.getId()).stream()
                                    .map(e -> new sn.unipod.filrouge.dto.ProjectDtos.ExerciseResponse(
                                            e.getId(), e.getOrderIndex(), e.getCode(), e.getTitle(), e.getObjective(), e.getDeliverable()))
                                    .toList();
                    boolean pub = sr != null && sr.isPublished();
                    return new PublicProjectCard(
                            p.getId(),
                            p.getCode(),
                            p.getTitle(),
                            p.getDescription(),
                            p.getProgressPercent(),
                            members,
                            pub,
                            pub ? sr.getTitle() : null,
                            pub ? sr.getAbstractText() : null,
                            pub ? sr.getPublishedAt() : null,
                            p.getDisplayOrder(),
                            p.getCategory(),
                            p.getBadge(),
                            p.getPhotoUrl(),
                            specMapper.toPdfInfo(p),
                            specMapper.parseStringList(p.getTagsJson()),
                            specMapper.parseArchitecture(p.getArchitectureJson()),
                            specMapper.parseHighlights(p.getHighlightsJson()),
                            specMapper.parseStringList(p.getControlsJson()),
                            chief != null ? chief.getFullName() : null,
                            exercises
                    );
                })
                .toList();
    }

    private ScientificReport createDefaultReport(Project project) {
        ScientificReport sr = new ScientificReport();
        sr.setProject(project);
        sr.setTitle("Conception et modélisation 3D du prototype « " + project.getTitle() + " »");
        sr.setAuthorsText(buildAuthorsText(project));
        sr.setAbstractText("Ce document présente la démarche de conception paramétrique sous Fusion 360 et l'intégration matérielle du projet " + project.getTitle() + " réalisé au sein de l'UniPod de l'Université Assane Seck de Ziguinchor (formation PNUD « Projets fil rouge »).");
        sr.setIntroductionText(project.getDescription());
        sr.setMethodsText("*Cliquez sur « Pré-remplir depuis les rapports » pour agréger automatiquement les séances et exercices.*");
        sr.setResultsText("Renseignez ici les cotes finales validées, les captures d'assemblage Fusion 360 et les vérifications d'encombrement.");
        sr.setDiscussionText("*Cliquez sur « Pré-remplir depuis les rapports » pour importer les blocages et limites constatés en atelier.*");
        sr.setConclusionText("Le prototype modélisé répond aux exigences fonctionnelles du cahier des charges et est prêt pour la phase de fabrication numérique (impression 3D / découpe laser).");
        sr.setReferencesText("- Supports de formation Module 1 — CAO / Fusion 360, UniPod UASZ / PNUD.\n- Documentation technique ESP32 & capteurs associés.");
        return scientificReportRepository.save(sr);
    }

    private String buildAuthorsText(Project project) {
        List<User> members = userRepository.findByProjectIdOrderByLastNameAscFirstNameAsc(project.getId());
        if (members.isEmpty()) {
            return "Équipe " + project.getCode() + " — UniPod UASZ";
        }
        return members.stream()
                .map(u -> u.getFirstName() + " " + u.getLastName().toUpperCase()
                        + (u.getRole() == Role.CHEF_GROUPE ? " (Chef de groupe)" : ""))
                .collect(Collectors.joining(", "));
    }

    private void checkEditPermission(Project project, User currentUser) {
        if (currentUser.getRole() == Role.MEMBRE) {
            throw new AccessDeniedException("Action réservée au chef de groupe ou à l'administrateur");
        }
        if (currentUser.getRole() == Role.CHEF_GROUPE &&
                (currentUser.getProject() == null || !currentUser.getProject().getId().equals(project.getId()))) {
            throw new AccessDeniedException("Vous ne pouvez éditer que la restitution de votre propre groupe");
        }
    }

    private ScientificReportResponse toResponse(ScientificReport sr) {
        List<AttachmentDto> allAttachments = new ArrayList<>();
        attachmentRepository.findByScientificReportId(sr.getId())
                .forEach(a -> allAttachments.add(reportService.toAttachmentDto(a)));
        attachmentRepository.findByReportProjectId(sr.getProject().getId())
                .forEach(a -> allAttachments.add(reportService.toAttachmentDto(a)));

        return new ScientificReportResponse(
                sr.getId(),
                sr.getProject().getId(),
                sr.getProject().getCode(),
                sr.getProject().getTitle(),
                sr.getProject().getProgressPercent(),
                sr.getTitle(),
                sr.getAuthorsText(),
                sr.getAbstractText(),
                sr.getIntroductionText(),
                sr.getMethodsText(),
                sr.getResultsText(),
                sr.getDiscussionText(),
                sr.getConclusionText(),
                sr.getReferencesText(),
                sr.isPublished(),
                sr.getPublishedAt(),
                sr.getUpdatedAt(),
                allAttachments
        );
    }
}

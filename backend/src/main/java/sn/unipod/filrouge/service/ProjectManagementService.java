package sn.unipod.filrouge.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ProjectDtos.*;
import sn.unipod.filrouge.model.Attachment;
import sn.unipod.filrouge.model.AttachmentContent;
import sn.unipod.filrouge.model.Exercise;
import sn.unipod.filrouge.model.Project;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.repository.*;

import java.io.IOException;
import java.util.Comparator;
import java.util.List;

@Service
public class ProjectManagementService {

    private final ProjectRepository projectRepository;
    private final ExerciseRepository exerciseRepository;
    private final AttachmentRepository attachmentRepository;
    private final AttachmentContentRepository attachmentContentRepository;
    private final StorageService storageService;
    private final ProjectSpecMapper specMapper;
    private final ReportService reportService;

    public ProjectManagementService(
            ProjectRepository projectRepository,
            ExerciseRepository exerciseRepository,
            AttachmentRepository attachmentRepository,
            AttachmentContentRepository attachmentContentRepository,
            StorageService storageService,
            ProjectSpecMapper specMapper,
            ReportService reportService) {
        this.projectRepository = projectRepository;
        this.exerciseRepository = exerciseRepository;
        this.attachmentRepository = attachmentRepository;
        this.attachmentContentRepository = attachmentContentRepository;
        this.storageService = storageService;
        this.specMapper = specMapper;
        this.reportService = reportService;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> listAllProjects(boolean includeInactive) {
        return projectRepository.findAll().stream()
                .filter(p -> includeInactive || p.isActive())
                .sorted(Comparator.comparing(Project::getDisplayOrder, Comparator.nullsLast(Integer::compareTo))
                        .thenComparing(Project::getCode))
                .map(reportService::toProjectResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProjectByCode(String code) {
        Project project = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));
        return reportService.toProjectResponse(project);
    }

    @Transactional
    public ProjectResponse createProject(ProjectUpsertRequest req, User currentUser) {
        requireAdmin(currentUser);
        String normalizedCode = req.code().trim().toUpperCase();
        if (projectRepository.findByCodeIgnoreCase(normalizedCode).isPresent()) {
            throw new IllegalArgumentException("Un projet avec le code " + normalizedCode + " existe déjà");
        }

        Project p = new Project();
        p.setCode(normalizedCode);
        applyFields(p, req);
        if (req.displayOrder() == null) {
            p.setDisplayOrder((int) projectRepository.count() + 1);
        }
        p.setActive(req.active() == null || req.active());

        Project saved = projectRepository.save(p);
        return reportService.toProjectResponse(saved);
    }

    @Transactional
    public ProjectResponse updateProject(String code, ProjectUpsertRequest req, User currentUser) {
        requireAdmin(currentUser);
        Project p = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));

        applyFields(p, req);
        if (req.displayOrder() != null) {
            p.setDisplayOrder(req.displayOrder());
        }
        if (req.active() != null) {
            p.setActive(req.active());
        }

        Project saved = projectRepository.save(p);
        return reportService.toProjectResponse(saved);
    }

    @Transactional
    public ProjectResponse setProjectActive(String code, boolean active, User currentUser) {
        requireAdmin(currentUser);
        Project p = projectRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + code));
        p.setActive(active);
        return reportService.toProjectResponse(projectRepository.save(p));
    }

    @Transactional
    public ExerciseResponse addExercise(String projectCode, ExerciseUpsertRequest req, User currentUser) {
        requireAdmin(currentUser);
        Project p = projectRepository.findByCodeIgnoreCase(projectCode)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + projectCode));

        String exCode = req.code().trim().toUpperCase();
        if (exerciseRepository.existsByProjectIdAndCode(p.getId(), exCode)) {
            throw new IllegalArgumentException("L'exercice " + exCode + " existe déjà pour le projet " + p.getCode());
        }

        int nextOrder = req.orderIndex() != null
                ? req.orderIndex()
                : exerciseRepository.findByProjectIdOrderByOrderIndexAsc(p.getId()).size() + 1;

        Exercise ex = new Exercise(p, nextOrder, exCode, req.title().trim(), req.objective(), req.deliverable());
        Exercise saved = exerciseRepository.save(ex);
        return toExerciseResponse(saved);
    }

    @Transactional
    public ExerciseResponse updateExercise(String projectCode, Long exerciseId, ExerciseUpsertRequest req, User currentUser) {
        requireAdmin(currentUser);
        Project p = projectRepository.findByCodeIgnoreCase(projectCode)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + projectCode));
        Exercise ex = exerciseRepository.findById(exerciseId)
                .filter(e -> e.getProject().getId().equals(p.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Exercice introuvable"));

        if (req.orderIndex() != null) ex.setOrderIndex(req.orderIndex());
        if (req.code() != null && !req.code().isBlank()) ex.setCode(req.code().trim().toUpperCase());
        if (req.title() != null && !req.title().isBlank()) ex.setTitle(req.title().trim());
        ex.setObjective(req.objective());
        ex.setDeliverable(req.deliverable());

        return toExerciseResponse(exerciseRepository.save(ex));
    }

    @Transactional
    public void deleteExercise(String projectCode, Long exerciseId, User currentUser) {
        requireAdmin(currentUser);
        Project p = projectRepository.findByCodeIgnoreCase(projectCode)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + projectCode));
        Exercise ex = exerciseRepository.findById(exerciseId)
                .filter(e -> e.getProject().getId().equals(p.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Exercice introuvable"));
        exerciseRepository.delete(ex);
    }

    @Transactional
    public ProjectResponse uploadProjectMedia(String projectCode, String kind, MultipartFile file, User currentUser) throws IOException {
        requireAdmin(currentUser);
        Project p = projectRepository.findByCodeIgnoreCase(projectCode)
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable : " + projectCode));

        StorageService.PreparedFile prepared = storageService.prepareForDatabase(file);
        Attachment att = new Attachment();
        att.setFileName(prepared.fileName());
        att.setOriginalName(prepared.originalName());
        att.setContentType(prepared.contentType());
        att.setFileSize(prepared.fileSize());
        att.setStoragePath(prepared.storagePath());
        att.setCaption("Projet " + p.getCode() + " (" + kind + ")");

        Attachment saved = attachmentRepository.save(att);
        attachmentContentRepository.save(new AttachmentContent(saved.getId(), prepared.bytes()));
        String downloadUrl = "/api/attachments/" + saved.getId() + "/download";

        if ("pdf".equalsIgnoreCase(kind)) {
            p.setPdfUrl(downloadUrl);
            p.setPdfFileName(prepared.originalName());
            if (p.getPdfTitle() == null || p.getPdfTitle().isBlank()) {
                p.setPdfTitle("Cahier CAO — " + p.getTitle());
            }
        } else {
            p.setPhotoUrl(downloadUrl);
        }

        return reportService.toProjectResponse(projectRepository.save(p));
    }

    private void applyFields(Project p, ProjectUpsertRequest req) {
        p.setTitle(req.title().trim());
        p.setDescription(req.description());
        if (req.category() != null) p.setCategory(req.category().trim());
        if (req.badge() != null) p.setBadge(req.badge().trim());
        if (req.photoUrl() != null) p.setPhotoUrl(req.photoUrl().trim());

        if (req.pdf() != null) {
            p.setPdfUrl(req.pdf().url());
            p.setPdfFileName(req.pdf().fileName());
            p.setPdfTitle(req.pdf().title());
            p.setPdfPages(req.pdf().pages());
            p.setPdfMeta(req.pdf().meta());
        }
        if (req.tags() != null) {
            p.setTagsJson(specMapper.toJson(req.tags()));
        }
        if (req.architecture() != null) {
            p.setArchitectureJson(specMapper.toJson(req.architecture()));
        }
        if (req.highlights() != null) {
            p.setHighlightsJson(specMapper.toJson(req.highlights()));
        }
        if (req.controls() != null) {
            p.setControlsJson(specMapper.toJson(req.controls()));
        }
    }

    private ExerciseResponse toExerciseResponse(Exercise e) {
        return new ExerciseResponse(e.getId(), e.getOrderIndex(), e.getCode(), e.getTitle(), e.getObjective(), e.getDeliverable());
    }

    private void requireAdmin(User user) {
        if (user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Action réservée à l'administrateur");
        }
    }
}

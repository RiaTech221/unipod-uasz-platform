package sn.unipod.filrouge.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ProjectDtos.*;
import sn.unipod.filrouge.dto.ReportDtos.*;
import sn.unipod.filrouge.model.*;
import sn.unipod.filrouge.model.enums.BlockerStatus;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.model.enums.Severity;
import sn.unipod.filrouge.repository.*;

import java.io.IOException;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
public class ReportService {

    private final ProjectRepository projectRepository;
    private final ExerciseRepository exerciseRepository;
    private final DailyReportRepository dailyReportRepository;
    private final BlockerRepository blockerRepository;
    private final AttachmentRepository attachmentRepository;
    private final AttachmentContentRepository attachmentContentRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;
    private final ProjectSpecMapper specMapper;
    private final AnnouncementService announcementService;

    public ReportService(
            ProjectRepository projectRepository,
            ExerciseRepository exerciseRepository,
            DailyReportRepository dailyReportRepository,
            BlockerRepository blockerRepository,
            AttachmentRepository attachmentRepository,
            AttachmentContentRepository attachmentContentRepository,
            UserRepository userRepository,
            StorageService storageService,
            ProjectSpecMapper specMapper,
            AnnouncementService announcementService) {
        this.projectRepository = projectRepository;
        this.exerciseRepository = exerciseRepository;
        this.dailyReportRepository = dailyReportRepository;
        this.blockerRepository = blockerRepository;
        this.attachmentRepository = attachmentRepository;
        this.attachmentContentRepository = attachmentContentRepository;
        this.userRepository = userRepository;
        this.storageService = storageService;
        this.specMapper = specMapper;
        this.announcementService = announcementService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        List<ProjectResponse> projects = projectRepository.findAll().stream()
                .filter(Project::isActive)
                .sorted(Comparator.comparing(Project::getDisplayOrder, Comparator.nullsLast(Integer::compareTo))
                        .thenComparing(Project::getCode))
                .map(this::toProjectResponse)
                .toList();

        List<DailyReportResponse> recentReports = dailyReportRepository
                .findAllByOrderByReportDateDescCreatedAtDesc().stream()
                .map(this::toReportResponse)
                .toList();

        List<BlockerDto> openBlockers = blockerRepository
                .findByStatusOrderByCreatedAtDesc(BlockerStatus.OUVERT).stream()
                .map(this::toBlockerDto)
                .toList();

        List<AnnouncementDto> announcements = announcementService.listAll();

        return new DashboardResponse(projects, recentReports, openBlockers, announcements);
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> listProjects() {
        return projectRepository.findAll().stream()
                .sorted(Comparator.comparing(Project::getDisplayOrder, Comparator.nullsLast(Integer::compareTo))
                        .thenComparing(Project::getCode))
                .map(this::toProjectResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DailyReportResponse> listReportsByProject(Long projectId) {
        return dailyReportRepository.findByProjectIdOrderByReportDateDescUpdatedAtDesc(projectId).stream()
                .map(this::toReportResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DailyReportResponse getReport(Long id) {
        DailyReport report = dailyReportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Rapport introuvable"));
        return toReportResponse(report);
    }

    @Transactional
    public DailyReportResponse upsertDailyReport(DailyReportRequest req, User currentUser) {
        if (currentUser.getRole() == Role.MEMBRE) {
            throw new AccessDeniedException("Seul le chef de groupe ou l'administrateur peut rédiger un rapport quotidien");
        }
        if (currentUser.getRole() == Role.CHEF_GROUPE &&
                (currentUser.getProject() == null || !currentUser.getProject().getId().equals(req.projectId()))) {
            throw new AccessDeniedException("Vous ne pouvez rédiger un rapport que pour votre propre groupe");
        }

        Project project = projectRepository.findById(req.projectId())
                .orElseThrow(() -> new IllegalArgumentException("Projet introuvable"));

        final DailyReport report = (req.reportId() != null
                ? dailyReportRepository.findById(req.reportId())
                        .filter(r -> r.getProject().getId().equals(project.getId()))
                : java.util.Optional.<DailyReport>empty())
                .or(() -> req.exerciseId() != null
                        ? dailyReportRepository.findByProjectIdAndReportDateAndExerciseId(
                                project.getId(), req.reportDate(), req.exerciseId())
                        : dailyReportRepository.findByProjectIdAndReportDateAndExerciseIsNull(
                                project.getId(), req.reportDate()))
                .orElseGet(DailyReport::new);

        report.setProject(project);
        if (report.getId() == null) {
            report.setAuthor(currentUser);
            report.setCreatedAt(Instant.now());
        }
        report.setReportDate(req.reportDate());
        report.setProgressPercent(req.progressPercent());
        report.setNextSteps(req.nextSteps());
        report.setNotes(req.notes());
        report.setUpdatedAt(Instant.now());

        if (req.exerciseId() != null) {
            Exercise ex = exerciseRepository.findById(req.exerciseId())
                    .orElseThrow(() -> new IllegalArgumentException("Exercice introuvable"));
            report.setExercise(ex);
        } else {
            report.setExercise(null);
        }

        // Tâches
        report.getTasks().clear();
        if (req.tasks() != null) {
            int idx = 0;
            for (TaskInput t : req.tasks()) {
                if (t.label() != null && !t.label().trim().isEmpty()) {
                    report.getTasks().add(new ReportTask(report, t.label().trim(), t.completed(), idx++));
                }
            }
        }

        // Appel
        report.getAttendances().clear();
        if (req.attendances() != null) {
            for (AttendanceInput a : req.attendances()) {
                userRepository.findById(a.userId()).ifPresent(member ->
                        report.getAttendances().add(new ReportAttendance(report, member, a.present())));
            }
        }

        // Blocages
        report.getBlockers().clear();
        if (req.blockers() != null) {
            for (BlockerInput b : req.blockers()) {
                if (b.description() != null && !b.description().trim().isEmpty()) {
                    Blocker blocker = new Blocker();
                    blocker.setReport(report);
                    blocker.setProject(project);
                    blocker.setDescription(b.description().trim());
                    blocker.setSeverity(parseSeverity(b.severity()));
                    BlockerStatus st = parseStatus(b.status());
                    blocker.setStatus(st);
                    if (st == BlockerStatus.RESOLU) {
                        blocker.setResolvedAt(Instant.now());
                    }
                    report.getBlockers().add(blocker);
                }
            }
        }

        DailyReport saved = dailyReportRepository.save(report);

        // Mettre à jour l'avancement du projet avec le dernier rapport modifié
        dailyReportRepository.findByProjectIdOrderByReportDateDescUpdatedAtDesc(project.getId())
                .stream()
                .findFirst()
                .ifPresent(latest -> {
                    project.setProgressPercent(latest.getProgressPercent());
                    projectRepository.save(project);
                });

        return toReportResponse(saved);
    }

    @Transactional
    public BlockerDto toggleBlockerStatus(Long blockerId, User currentUser) {
        Blocker blocker = blockerRepository.findById(blockerId)
                .orElseThrow(() -> new IllegalArgumentException("Blocage introuvable"));
        if (currentUser.getRole() == Role.MEMBRE) {
            throw new AccessDeniedException("Action réservée au chef de groupe ou à l'administrateur");
        }
        if (currentUser.getRole() == Role.CHEF_GROUPE &&
                (currentUser.getProject() == null || !currentUser.getProject().getId().equals(blocker.getProject().getId()))) {
            throw new AccessDeniedException("Vous ne pouvez modifier que les blocages de votre groupe");
        }

        if (blocker.getStatus() == BlockerStatus.OUVERT) {
            blocker.setStatus(BlockerStatus.RESOLU);
            blocker.setResolvedAt(Instant.now());
        } else {
            blocker.setStatus(BlockerStatus.OUVERT);
            blocker.setResolvedAt(null);
        }
        return toBlockerDto(blockerRepository.save(blocker));
    }

    @Transactional
    public AttachmentDto attachToReport(Long reportId, MultipartFile file, String caption, User currentUser) throws IOException {
        DailyReport report = dailyReportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException("Rapport introuvable"));
        if (currentUser.getRole() == Role.MEMBRE) {
            throw new AccessDeniedException("Action réservée au chef de groupe ou à l'administrateur");
        }
        if (currentUser.getRole() == Role.CHEF_GROUPE &&
                (currentUser.getProject() == null || !currentUser.getProject().getId().equals(report.getProject().getId()))) {
            throw new AccessDeniedException("Vous ne pouvez joindre un fichier qu'à votre propre groupe");
        }

        StorageService.PreparedFile prepared = storageService.prepareForDatabase(file);
        Attachment att = new Attachment();
        att.setReport(report);
        att.setFileName(prepared.fileName());
        att.setOriginalName(prepared.originalName());
        att.setContentType(prepared.contentType());
        att.setFileSize(prepared.fileSize());
        att.setStoragePath(prepared.storagePath());
        att.setCaption(caption);

        Attachment saved = attachmentRepository.save(att);
        attachmentContentRepository.save(new AttachmentContent(saved.getId(), prepared.bytes()));
        return toAttachmentDto(saved);
    }

    @Transactional
    public void deleteAttachment(Long attachmentId, User currentUser) {
        Attachment att = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new IllegalArgumentException("Pièce jointe introuvable"));
        if (currentUser.getRole() == Role.MEMBRE) {
            throw new AccessDeniedException("Action non autorisée");
        }
        attachmentContentRepository.deleteById(attachmentId);
        storageService.delete(att.getStoragePath());
        attachmentRepository.delete(att);
    }

    public ProjectResponse toProjectResponse(Project p) {
        int memberCount = (int) userRepository.countByProjectId(p.getId());
        User chief = userRepository.findByProjectIdAndRole(p.getId(), Role.CHEF_GROUPE).orElse(null);
        List<ExerciseResponse> exercises = exerciseRepository.findByProjectIdOrderByOrderIndexAsc(p.getId())
                .stream()
                .map(e -> new ExerciseResponse(e.getId(), e.getOrderIndex(), e.getCode(), e.getTitle(), e.getObjective(), e.getDeliverable()))
                .toList();

        return new ProjectResponse(
                p.getId(),
                p.getCode(),
                p.getTitle(),
                p.getDescription(),
                p.getProgressPercent(),
                p.getDisplayOrder(),
                p.getCategory(),
                p.getBadge(),
                p.getPhotoUrl(),
                specMapper.toPdfInfo(p),
                specMapper.parseStringList(p.getTagsJson()),
                specMapper.parseArchitecture(p.getArchitectureJson()),
                specMapper.parseHighlights(p.getHighlightsJson()),
                specMapper.parseStringList(p.getControlsJson()),
                p.isActive(),
                memberCount,
                chief != null ? chief.getFullName() : null,
                chief != null ? chief.getId() : null,
                exercises
        );
    }

    public DailyReportResponse toReportResponse(DailyReport r) {
        List<TaskDto> tasks = r.getTasks().stream()
                .map(t -> new TaskDto(t.getId(), t.getLabel(), t.isCompleted(), t.getSortOrder()))
                .toList();
        List<AttendanceDto> attendances = r.getAttendances().stream()
                .map(a -> new AttendanceDto(a.getId(), a.getUser().getId(), a.getUser().getFullName(), a.isPresent()))
                .toList();
        List<BlockerDto> blockers = r.getBlockers().stream()
                .map(this::toBlockerDto)
                .toList();
        List<AttachmentDto> attachments = r.getAttachments().stream()
                .map(this::toAttachmentDto)
                .toList();

        return new DailyReportResponse(
                r.getId(),
                r.getProject().getId(),
                r.getProject().getCode(),
                r.getProject().getTitle(),
                r.getAuthor().getId(),
                r.getAuthor().getFullName(),
                r.getExercise() != null ? r.getExercise().getId() : null,
                r.getExercise() != null ? r.getExercise().getCode() : null,
                r.getExercise() != null ? r.getExercise().getTitle() : null,
                r.getReportDate(),
                r.getProgressPercent(),
                r.getNextSteps(),
                r.getNotes(),
                tasks,
                attendances,
                blockers,
                attachments,
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    public BlockerDto toBlockerDto(Blocker b) {
        return new BlockerDto(
                b.getId(),
                b.getReport().getId(),
                b.getProject().getId(),
                b.getProject().getCode(),
                b.getProject().getTitle(),
                b.getReport().getReportDate(),
                b.getDescription(),
                b.getSeverity().name(),
                b.getStatus().name(),
                b.getResolvedAt(),
                b.getCreatedAt()
        );
    }

    public AttachmentDto toAttachmentDto(Attachment a) {
        return new AttachmentDto(
                a.getId(),
                a.getOriginalName(),
                a.getContentType(),
                a.getFileSize(),
                a.getCaption(),
                "/api/attachments/" + a.getId() + "/download",
                a.getUploadedAt()
        );
    }

    private Severity parseSeverity(String val) {
        if (val == null) return Severity.MOYEN;
        try {
            return Severity.valueOf(val.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return Severity.MOYEN;
        }
    }

    private BlockerStatus parseStatus(String val) {
        if (val == null) return BlockerStatus.OUVERT;
        try {
            return BlockerStatus.valueOf(val.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return BlockerStatus.OUVERT;
        }
    }
}

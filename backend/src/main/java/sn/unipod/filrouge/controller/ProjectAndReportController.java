package sn.unipod.filrouge.controller;

import jakarta.validation.Valid;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ProjectDtos.*;
import sn.unipod.filrouge.dto.ReportDtos.*;
import sn.unipod.filrouge.model.Attachment;
import sn.unipod.filrouge.model.AttachmentContent;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.repository.AttachmentContentRepository;
import sn.unipod.filrouge.repository.AttachmentRepository;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.service.ReportService;
import sn.unipod.filrouge.service.StorageService;

import java.io.IOException;
import java.net.MalformedURLException;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class ProjectAndReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;
    private final AttachmentRepository attachmentRepository;
    private final AttachmentContentRepository attachmentContentRepository;
    private final StorageService storageService;

    public ProjectAndReportController(
            ReportService reportService,
            UserRepository userRepository,
            AttachmentRepository attachmentRepository,
            AttachmentContentRepository attachmentContentRepository,
            StorageService storageService) {
        this.reportService = reportService;
        this.userRepository = userRepository;
        this.attachmentRepository = attachmentRepository;
        this.attachmentContentRepository = attachmentContentRepository;
        this.storageService = storageService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        return reportService.getDashboard();
    }

    @GetMapping("/projects")
    public List<ProjectResponse> listProjects() {
        return reportService.listProjects();
    }

    @GetMapping("/projects/{projectId}/reports")
    public List<DailyReportResponse> listProjectReports(@PathVariable Long projectId) {
        return reportService.listReportsByProject(projectId);
    }

    @GetMapping("/reports/{id}")
    public DailyReportResponse getReport(@PathVariable Long id) {
        return reportService.getReport(id);
    }

    @PostMapping("/reports")
    public DailyReportResponse saveReport(
            @Valid @RequestBody DailyReportRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        User current = getCurrentUser(principal);
        return reportService.upsertDailyReport(req, current);
    }

    @PatchMapping("/blockers/{blockerId}/toggle")
    public BlockerDto toggleBlocker(
            @PathVariable Long blockerId,
            @AuthenticationPrincipal UserDetails principal) {
        return reportService.toggleBlockerStatus(blockerId, getCurrentUser(principal));
    }

    @PostMapping("/reports/{reportId}/attachments")
    public AttachmentDto uploadAttachment(
            @PathVariable Long reportId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "caption", required = false) String caption,
            @AuthenticationPrincipal UserDetails principal) throws IOException {
        return reportService.attachToReport(reportId, file, caption, getCurrentUser(principal));
    }

    @DeleteMapping("/attachments/{attachmentId}")
    public void deleteAttachment(
            @PathVariable Long attachmentId,
            @AuthenticationPrincipal UserDetails principal) {
        reportService.deleteAttachment(attachmentId, getCurrentUser(principal));
    }

    @GetMapping("/attachments/{attachmentId}/download")
    public ResponseEntity<Resource> downloadAttachment(@PathVariable Long attachmentId) throws MalformedURLException {
        Attachment att = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new IllegalArgumentException("Pièce jointe introuvable"));

        Resource res;
        Long contentLength = att.getFileSize();
        Optional<AttachmentContent> storedInDb = attachmentContentRepository.findById(attachmentId);
        if (storedInDb.isPresent()) {
            byte[] bytes = storedInDb.get().getData();
            res = new ByteArrayResource(bytes);
            contentLength = (long) bytes.length;
        } else if (att.getStoragePath() != null && !att.getStoragePath().startsWith("db://")) {
            res = storageService.loadAsResource(att.getStoragePath());
        } else {
            throw new IllegalArgumentException("Contenu du fichier introuvable");
        }

        MediaType mediaType = att.getContentType() != null
                ? MediaType.parseMediaType(att.getContentType())
                : MediaType.APPLICATION_OCTET_STREAM;
        String safeFileName = (att.getOriginalName() != null ? att.getOriginalName() : "fichier")
                .replace("\"", "")
                .replace("\r", "")
                .replace("\n", "");

        ResponseEntity.BodyBuilder builder = ResponseEntity.ok()
                .contentType(mediaType)
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS).cachePublic())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + safeFileName + "\"");
        if (contentLength != null) {
            builder.contentLength(contentLength);
        }
        return builder.body(res);
    }

    private User getCurrentUser(UserDetails principal) {
        return userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
    }
}

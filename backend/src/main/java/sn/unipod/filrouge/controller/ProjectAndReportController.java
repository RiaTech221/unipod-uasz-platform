package sn.unipod.filrouge.controller;

import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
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
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.repository.AttachmentRepository;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.service.ReportService;
import sn.unipod.filrouge.service.StorageService;

import java.io.IOException;
import java.net.MalformedURLException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProjectAndReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;
    private final AttachmentRepository attachmentRepository;
    private final StorageService storageService;

    public ProjectAndReportController(
            ReportService reportService,
            UserRepository userRepository,
            AttachmentRepository attachmentRepository,
            StorageService storageService) {
        this.reportService = reportService;
        this.userRepository = userRepository;
        this.attachmentRepository = attachmentRepository;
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
        Resource res = storageService.loadAsResource(att.getStoragePath());
        MediaType mediaType = att.getContentType() != null
                ? MediaType.parseMediaType(att.getContentType())
                : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + att.getOriginalName() + "\"")
                .body(res);
    }

    private User getCurrentUser(UserDetails principal) {
        return userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
    }
}

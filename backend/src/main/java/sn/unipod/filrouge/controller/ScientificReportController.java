package sn.unipod.filrouge.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ReportDtos.AttachmentDto;
import sn.unipod.filrouge.dto.ScientificReportDtos.*;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.service.ScientificReportService;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ScientificReportController {

    private final ScientificReportService scientificReportService;
    private final UserRepository userRepository;

    public ScientificReportController(
            ScientificReportService scientificReportService,
            UserRepository userRepository) {
        this.scientificReportService = scientificReportService;
        this.userRepository = userRepository;
    }

    @GetMapping("/scientific-reports/{projectCode}")
    public ScientificReportResponse getByProject(@PathVariable String projectCode) {
        return scientificReportService.getOrCreateByProjectCode(projectCode);
    }

    @PostMapping("/scientific-reports/{projectCode}/prefill")
    public ScientificReportResponse prefill(
            @PathVariable String projectCode,
            @AuthenticationPrincipal UserDetails principal) {
        return scientificReportService.prefillFromDailyReports(projectCode, getCurrentUser(principal));
    }

    @PutMapping("/scientific-reports/{projectCode}")
    public ScientificReportResponse update(
            @PathVariable String projectCode,
            @RequestBody ScientificReportUpdateRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return scientificReportService.updateReport(projectCode, req, getCurrentUser(principal));
    }

    @PostMapping("/scientific-reports/{projectCode}/attachments")
    public AttachmentDto attachImage(
            @PathVariable String projectCode,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "caption", required = false) String caption,
            @AuthenticationPrincipal UserDetails principal) throws IOException {
        return scientificReportService.attachToScientificReport(projectCode, file, caption, getCurrentUser(principal));
    }

    @GetMapping("/public/projects")
    public List<ScientificReportResponse> listPublic() {
        return scientificReportService.listPublicPublished();
    }

    @GetMapping("/public/overview")
    public List<PublicProjectCard> listPublicOverview() {
        return scientificReportService.listPublicOverview();
    }

    @GetMapping("/public/projects/{projectCode}")
    public ScientificReportResponse getPublic(@PathVariable String projectCode) {
        return scientificReportService.getPublicByProjectCode(projectCode);
    }

    private User getCurrentUser(UserDetails principal) {
        return userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
    }
}

package sn.unipod.filrouge.controller;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import sn.unipod.filrouge.dto.ParticipantDtos.*;
import sn.unipod.filrouge.service.ParticipantService;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/participants")
public class ParticipantController {

    private final ParticipantService participantService;

    public ParticipantController(ParticipantService participantService) {
        this.participantService = participantService;
    }

    @GetMapping
    public List<ParticipantResponse> listAll() {
        return participantService.listParticipants();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ParticipantResponse create(@Valid @RequestBody CreateParticipantRequest req) {
        return participantService.createParticipant(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ParticipantResponse update(@PathVariable Long id, @Valid @RequestBody UpdateParticipantRequest req) {
        return participantService.updateParticipant(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        participantService.deleteParticipant(id);
    }

    @PostMapping("/{id}/assign-chief")
    @PreAuthorize("hasRole('ADMIN')")
    public ParticipantResponse assignChief(@PathVariable Long id) {
        return participantService.assignChief(id);
    }

    @PostMapping("/{id}/remove-chief")
    @PreAuthorize("hasRole('ADMIN')")
    public ParticipantResponse removeChief(@PathVariable Long id) {
        return participantService.removeChief(id);
    }

    @PatchMapping("/{id}/group")
    @PreAuthorize("hasRole('ADMIN')")
    public ParticipantResponse changeGroup(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> body) {
        return participantService.changeGroup(id, body.get("projectCode"));
    }

    @PostMapping("/auto-balance")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ParticipantResponse> autoBalance() {
        return participantService.autoBalanceUnassigned();
    }

    @PostMapping("/import-csv")
    @PreAuthorize("hasRole('ADMIN')")
    public CsvImportResult importCsv(@RequestParam("file") MultipartFile file) throws IOException {
        return participantService.importCsv(file);
    }
}

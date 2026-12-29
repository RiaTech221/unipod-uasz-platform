package sn.unipod.filrouge.controller;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import sn.unipod.filrouge.dto.ProjectDtos.AnnouncementDto;
import sn.unipod.filrouge.dto.ProjectDtos.AnnouncementUpsertRequest;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.service.AnnouncementService;

import java.util.List;

@RestController
@RequestMapping("/api")
public class AnnouncementController {

    private final AnnouncementService announcementService;
    private final UserRepository userRepository;

    public AnnouncementController(AnnouncementService announcementService, UserRepository userRepository) {
        this.announcementService = announcementService;
        this.userRepository = userRepository;
    }

    @GetMapping("/public/announcements")
    public List<AnnouncementDto> listPublic() {
        return announcementService.listPublic();
    }

    @GetMapping("/announcements")
    public List<AnnouncementDto> listAll() {
        return announcementService.listAll();
    }

    @PostMapping("/announcements")
    public AnnouncementDto create(
            @Valid @RequestBody AnnouncementUpsertRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return announcementService.create(req, getCurrentUser(principal));
    }

    @PutMapping("/announcements/{id}")
    public AnnouncementDto update(
            @PathVariable Long id,
            @Valid @RequestBody AnnouncementUpsertRequest req,
            @AuthenticationPrincipal UserDetails principal) {
        return announcementService.update(id, req, getCurrentUser(principal));
    }

    @DeleteMapping("/announcements/{id}")
    public void delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal) {
        announcementService.delete(id, getCurrentUser(principal));
    }

    private User getCurrentUser(UserDetails principal) {
        return userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable"));
    }
}

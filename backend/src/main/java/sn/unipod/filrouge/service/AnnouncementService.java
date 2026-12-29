package sn.unipod.filrouge.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sn.unipod.filrouge.dto.ProjectDtos.AnnouncementDto;
import sn.unipod.filrouge.dto.ProjectDtos.AnnouncementUpsertRequest;
import sn.unipod.filrouge.model.Announcement;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.repository.AnnouncementRepository;

import java.time.Instant;
import java.util.List;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> listAll() {
        return announcementRepository.findAllByOrderByPinnedDescCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> listPublic() {
        return announcementRepository.findByPublicVisibleTrueOrderByPinnedDescCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public AnnouncementDto create(AnnouncementUpsertRequest req, User currentUser) {
        requireAdmin(currentUser);
        Announcement a = new Announcement();
        a.setTitle(req.title().trim());
        a.setContent(req.content().trim());
        a.setCategory(normalizeCategory(req.category()));
        a.setPinned(Boolean.TRUE.equals(req.pinned()));
        a.setPublicVisible(req.publicVisible() == null || req.publicVisible());
        a.setAuthor(currentUser);
        a.setCreatedAt(Instant.now());
        a.setUpdatedAt(Instant.now());
        return toDto(announcementRepository.save(a));
    }

    @Transactional
    public AnnouncementDto update(Long id, AnnouncementUpsertRequest req, User currentUser) {
        requireAdmin(currentUser);
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Annonce introuvable"));
        a.setTitle(req.title().trim());
        a.setContent(req.content().trim());
        if (req.category() != null) {
            a.setCategory(normalizeCategory(req.category()));
        }
        if (req.pinned() != null) {
            a.setPinned(req.pinned());
        }
        if (req.publicVisible() != null) {
            a.setPublicVisible(req.publicVisible());
        }
        a.setUpdatedAt(Instant.now());
        return toDto(announcementRepository.save(a));
    }

    @Transactional
    public void delete(Long id, User currentUser) {
        requireAdmin(currentUser);
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Annonce introuvable"));
        announcementRepository.delete(a);
    }

    public AnnouncementDto toDto(Announcement a) {
        String authorName = a.getAuthor() != null ? a.getAuthor().getFullName() : "Équipe UniPod";
        return new AnnouncementDto(
                a.getId(),
                a.getTitle(),
                a.getContent(),
                a.getCategory(),
                a.isPinned(),
                a.isPublicVisible(),
                authorName,
                a.getCreatedAt(),
                a.getUpdatedAt()
        );
    }

    private void requireAdmin(User user) {
        if (user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Action réservée à l'administrateur");
        }
    }

    private String normalizeCategory(String cat) {
        if (cat == null || cat.isBlank()) {
            return "INFO";
        }
        String up = cat.trim().toUpperCase();
        return switch (up) {
            case "INFO", "ATELIER", "SOUTENANCE", "URGENT" -> up;
            default -> "INFO";
        };
    }
}

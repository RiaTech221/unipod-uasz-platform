package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.Announcement;

import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findAllByOrderByPinnedDescCreatedAtDesc();
    List<Announcement> findByPublicVisibleTrueOrderByPinnedDescCreatedAtDesc();
}

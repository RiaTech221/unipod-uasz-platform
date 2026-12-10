package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.Blocker;
import sn.unipod.filrouge.model.enums.BlockerStatus;

import java.util.List;

public interface BlockerRepository extends JpaRepository<Blocker, Long> {
    List<Blocker> findByStatusOrderByCreatedAtDesc(BlockerStatus status);
    List<Blocker> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    List<Blocker> findByProjectIdAndStatusOrderByCreatedAtDesc(Long projectId, BlockerStatus status);
}

package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.ScientificReport;

import java.util.Optional;

public interface ScientificReportRepository extends JpaRepository<ScientificReport, Long> {
    Optional<ScientificReport> findByProjectId(Long projectId);
    Optional<ScientificReport> findByProjectCodeIgnoreCase(String code);
}

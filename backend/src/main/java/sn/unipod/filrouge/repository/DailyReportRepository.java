package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.DailyReport;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyReportRepository extends JpaRepository<DailyReport, Long> {
    List<DailyReport> findByProjectIdOrderByReportDateDesc(Long projectId);
    List<DailyReport> findByProjectIdOrderByReportDateDescUpdatedAtDesc(Long projectId);
    List<DailyReport> findAllByOrderByReportDateDescCreatedAtDesc();
    Optional<DailyReport> findByProjectIdAndReportDate(Long projectId, LocalDate reportDate);
    Optional<DailyReport> findByProjectIdAndReportDateAndExerciseId(Long projectId, LocalDate reportDate, Long exerciseId);
    Optional<DailyReport> findByProjectIdAndReportDateAndExerciseIsNull(Long projectId, LocalDate reportDate);
}

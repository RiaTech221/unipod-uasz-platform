package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.Exercise;

import java.util.List;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    List<Exercise> findByProjectIdOrderByOrderIndexAsc(Long projectId);
    boolean existsByProjectIdAndCode(Long projectId, String code);
}

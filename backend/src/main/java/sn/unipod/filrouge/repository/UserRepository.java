package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.model.enums.Role;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRoleNotOrderByLastNameAscFirstNameAsc(Role role);
    List<User> findByProjectIdOrderByLastNameAscFirstNameAsc(Long projectId);
    List<User> findByProjectIsNullAndRoleNot(Role role);
    Optional<User> findByProjectIdAndRole(Long projectId, Role role);
    long countByProjectId(Long projectId);
}

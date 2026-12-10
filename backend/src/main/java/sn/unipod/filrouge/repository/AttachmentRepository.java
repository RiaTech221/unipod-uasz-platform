package sn.unipod.filrouge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.unipod.filrouge.model.Attachment;

import java.util.List;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findByReportId(Long reportId);
    List<Attachment> findByReportProjectId(Long projectId);
    List<Attachment> findByScientificReportId(Long scientificReportId);
}

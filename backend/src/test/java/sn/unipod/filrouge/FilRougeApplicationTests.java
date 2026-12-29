package sn.unipod.filrouge;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;
import sn.unipod.filrouge.dto.ParticipantDtos.ParticipantResponse;
import sn.unipod.filrouge.dto.ReportDtos.AttachmentDto;
import sn.unipod.filrouge.model.AttachmentContent;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.repository.AttachmentContentRepository;
import sn.unipod.filrouge.repository.ExerciseRepository;
import sn.unipod.filrouge.repository.ProjectRepository;
import sn.unipod.filrouge.repository.UserRepository;
import sn.unipod.filrouge.service.ParticipantService;
import sn.unipod.filrouge.service.ReportService;
import sn.unipod.filrouge.service.ScientificReportService;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class FilRougeApplicationTests {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ExerciseRepository exerciseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ParticipantService participantService;

    @Autowired
    private ScientificReportService scientificReportService;

    @Autowired
    private ReportService reportService;

    @Autowired
    private AttachmentContentRepository attachmentContentRepository;

    @Test
    void seedLoadsProjectsExercisesAnd18Participants() {
        assertThat(projectRepository.count()).isEqualTo(2);
        assertThat(exerciseRepository.count()).isEqualTo(15);

        List<ParticipantResponse> participants = participantService.listParticipants();
        assertThat(participants).hasSize(18);
        assertThat(participants.stream().filter(p -> "P1".equals(p.projectCode())).count()).isEqualTo(7);
        assertThat(participants.stream().filter(p -> "P2".equals(p.projectCode())).count()).isEqualTo(8);
        assertThat(participants.stream().filter(p -> p.projectCode() == null).count()).isEqualTo(3);
    }

    @Test
    void assignChiefEnforcesSingleChiefPerGroup() {
        List<ParticipantResponse> p1Members = participantService.listParticipants().stream()
                .filter(p -> "P1".equals(p.projectCode()))
                .toList();

        participantService.assignChief(p1Members.get(0).id());
        participantService.assignChief(p1Members.get(1).id());

        List<ParticipantResponse> updatedP1 = participantService.listParticipants().stream()
                .filter(p -> "P1".equals(p.projectCode()))
                .toList();

        long chiefs = updatedP1.stream().filter(p -> Role.CHEF_GROUPE.name().equals(p.role())).count();
        assertThat(chiefs).isEqualTo(1);
        assertThat(updatedP1.stream()
                .filter(p -> p.id().equals(p1Members.get(1).id()))
                .findFirst().orElseThrow().role()).isEqualTo(Role.CHEF_GROUPE.name());
    }

    @Test
    void autoBalanceDistributesUnassignedEvenly() {
        List<ParticipantResponse> balanced = participantService.autoBalanceUnassigned();
        long p1Count = balanced.stream().filter(p -> "P1".equals(p.projectCode())).count();
        long p2Count = balanced.stream().filter(p -> "P2".equals(p.projectCode())).count();
        long unassigned = balanced.stream().filter(p -> p.projectCode() == null).count();

        assertThat(unassigned).isZero();
        assertThat(p1Count).isEqualTo(9);
        assertThat(p2Count).isEqualTo(9);
    }

    @Test
    void pdfAndImageAttachmentsArePersistedInDatabase() throws Exception {
        User admin = userRepository.findByEmailIgnoreCase("admin@unipod.sn").orElseThrow();
        byte[] pdfBytes = "%PDF-1.4 test document".getBytes();
        MockMultipartFile pdfFile = new MockMultipartFile(
                "file", "cahier-prototype.pdf", "application/pdf", pdfBytes);

        AttachmentDto uploaded = scientificReportService.attachToScientificReport(
                "P1", pdfFile, "Cahier technique P1", admin);

        assertThat(uploaded.id()).isNotNull();
        assertThat(uploaded.contentType()).isEqualTo("application/pdf");
        assertThat(uploaded.originalName()).isEqualTo("cahier-prototype.pdf");

        AttachmentContent content = attachmentContentRepository.findById(uploaded.id()).orElseThrow();
        assertThat(content.getData()).isEqualTo(pdfBytes);

        reportService.deleteAttachment(uploaded.id(), admin);
        assertThat(attachmentContentRepository.findById(uploaded.id())).isEmpty();
    }
}

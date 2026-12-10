package sn.unipod.filrouge.model;

import jakarta.persistence.*;
import sn.unipod.filrouge.model.enums.BlockerStatus;
import sn.unipod.filrouge.model.enums.Severity;
import java.time.Instant;

@Entity
@Table(name = "blockers")
public class Blocker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private DailyReport report;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Severity severity = Severity.MOYEN;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private BlockerStatus status = BlockerStatus.OUVERT;

    private Instant resolvedAt;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Blocker() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public DailyReport getReport() { return report; }
    public void setReport(DailyReport report) { this.report = report; }
    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Severity getSeverity() { return severity; }
    public void setSeverity(Severity severity) { this.severity = severity; }
    public BlockerStatus getStatus() { return status; }
    public void setStatus(BlockerStatus status) { this.status = status; }
    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

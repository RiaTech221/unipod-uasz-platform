package sn.unipod.filrouge.model;

import jakarta.persistence.*;

@Entity
@Table(name = "report_tasks")
public class ReportTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private DailyReport report;

    @Column(nullable = false, length = 300)
    private String label;

    @Column(nullable = false)
    private boolean completed = false;

    @Column(nullable = false)
    private Integer sortOrder = 0;

    public ReportTask() {}

    public ReportTask(DailyReport report, String label, boolean completed, Integer sortOrder) {
        this.report = report;
        this.label = label;
        this.completed = completed;
        this.sortOrder = sortOrder;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public DailyReport getReport() { return report; }
    public void setReport(DailyReport report) { this.report = report; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
}

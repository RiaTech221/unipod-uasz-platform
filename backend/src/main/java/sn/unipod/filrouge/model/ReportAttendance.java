package sn.unipod.filrouge.model;

import jakarta.persistence.*;

@Entity
@Table(name = "report_attendances")
public class ReportAttendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private DailyReport report;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private boolean present = true;

    public ReportAttendance() {}

    public ReportAttendance(DailyReport report, User user, boolean present) {
        this.report = report;
        this.user = user;
        this.present = present;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public DailyReport getReport() { return report; }
    public void setReport(DailyReport report) { this.report = report; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public boolean isPresent() { return present; }
    public void setPresent(boolean present) { this.present = present; }
}

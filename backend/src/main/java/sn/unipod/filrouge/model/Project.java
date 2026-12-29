package sn.unipod.filrouge.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 16)
    private String code;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Integer progressPercent = 0;

    @Column(nullable = false)
    private Integer displayOrder = 1;

    @Column(length = 120)
    private String category;

    @Column(length = 120)
    private String badge;

    @Column(length = 500)
    private String photoUrl;

    @Column(length = 500)
    private String pdfUrl;

    @Column(length = 255)
    private String pdfFileName;

    @Column(length = 255)
    private String pdfTitle;

    @Column(length = 64)
    private String pdfPages;

    @Column(length = 255)
    private String pdfMeta;

    @Column(columnDefinition = "TEXT")
    private String tagsJson;

    @Column(columnDefinition = "TEXT")
    private String architectureJson;

    @Column(columnDefinition = "TEXT")
    private String highlightsJson;

    @Column(columnDefinition = "TEXT")
    private String controlsJson;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Project() {}

    public Project(String code, String title, String description) {
        this.code = code;
        this.title = title;
        this.description = description;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getProgressPercent() { return progressPercent; }
    public void setProgressPercent(Integer progressPercent) { this.progressPercent = progressPercent; }
    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
    public String getPdfUrl() { return pdfUrl; }
    public void setPdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; }
    public String getPdfFileName() { return pdfFileName; }
    public void setPdfFileName(String pdfFileName) { this.pdfFileName = pdfFileName; }
    public String getPdfTitle() { return pdfTitle; }
    public void setPdfTitle(String pdfTitle) { this.pdfTitle = pdfTitle; }
    public String getPdfPages() { return pdfPages; }
    public void setPdfPages(String pdfPages) { this.pdfPages = pdfPages; }
    public String getPdfMeta() { return pdfMeta; }
    public void setPdfMeta(String pdfMeta) { this.pdfMeta = pdfMeta; }
    public String getTagsJson() { return tagsJson; }
    public void setTagsJson(String tagsJson) { this.tagsJson = tagsJson; }
    public String getArchitectureJson() { return architectureJson; }
    public void setArchitectureJson(String architectureJson) { this.architectureJson = architectureJson; }
    public String getHighlightsJson() { return highlightsJson; }
    public void setHighlightsJson(String highlightsJson) { this.highlightsJson = highlightsJson; }
    public String getControlsJson() { return controlsJson; }
    public void setControlsJson(String controlsJson) { this.controlsJson = controlsJson; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

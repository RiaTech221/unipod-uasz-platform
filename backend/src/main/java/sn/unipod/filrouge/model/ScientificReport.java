package sn.unipod.filrouge.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "scientific_reports")
public class ScientificReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, unique = true)
    private Project project;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String authorsText;

    @Column(columnDefinition = "TEXT")
    private String abstractText;

    @Column(columnDefinition = "TEXT")
    private String introductionText;

    @Column(columnDefinition = "TEXT")
    private String methodsText;

    @Column(columnDefinition = "TEXT")
    private String resultsText;

    @Column(columnDefinition = "TEXT")
    private String discussionText;

    @Column(columnDefinition = "TEXT")
    private String conclusionText;

    @Column(columnDefinition = "TEXT")
    private String referencesText;

    @Column(nullable = false)
    private boolean published = false;

    private Instant publishedAt;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public ScientificReport() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAuthorsText() { return authorsText; }
    public void setAuthorsText(String authorsText) { this.authorsText = authorsText; }
    public String getAbstractText() { return abstractText; }
    public void setAbstractText(String abstractText) { this.abstractText = abstractText; }
    public String getIntroductionText() { return introductionText; }
    public void setIntroductionText(String introductionText) { this.introductionText = introductionText; }
    public String getMethodsText() { return methodsText; }
    public void setMethodsText(String methodsText) { this.methodsText = methodsText; }
    public String getResultsText() { return resultsText; }
    public void setResultsText(String resultsText) { this.resultsText = resultsText; }
    public String getDiscussionText() { return discussionText; }
    public void setDiscussionText(String discussionText) { this.discussionText = discussionText; }
    public String getConclusionText() { return conclusionText; }
    public void setConclusionText(String conclusionText) { this.conclusionText = conclusionText; }
    public String getReferencesText() { return referencesText; }
    public void setReferencesText(String referencesText) { this.referencesText = referencesText; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

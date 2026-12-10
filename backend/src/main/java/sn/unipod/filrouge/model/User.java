package sn.unipod.filrouge.model;

import jakarta.persistence.*;
import sn.unipod.filrouge.model.enums.Role;
import java.time.Instant;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String firstName;

    @Column(nullable = false, length = 100)
    private String lastName;

    @Column(length = 40)
    private String phone;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(nullable = false)
    private boolean emailGenerated = false;

    @Column(nullable = false)
    private String passwordHash;

    @Column(length = 64)
    private String generatedPasswordPlain;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private Role role = Role.MEMBRE;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    private Project project;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public User() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public boolean isEmailGenerated() { return emailGenerated; }
    public void setEmailGenerated(boolean emailGenerated) { this.emailGenerated = emailGenerated; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getGeneratedPasswordPlain() { return generatedPasswordPlain; }
    public void setGeneratedPasswordPlain(String generatedPasswordPlain) { this.generatedPasswordPlain = generatedPasswordPlain; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public String getFullName() {
        return lastName.toUpperCase() + " " + firstName;
    }
}

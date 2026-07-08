package com.example.tasktide.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;

@Entity
@Table(name = "teams")
public class TeamEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Team name is required")
    @Column(nullable = false)
    private String teamName;

    @NotBlank(message = "Description is required")
    @Column(nullable = false)
    private String description;

    @NotBlank(message = "Team lead is required")
    @Column(nullable = false)
    private String teamLead;

    @NotNull(message = "Member count is required")
    @Min(value = 1, message = "Member count must be at least 1")
    private Integer memberCount;

    @NotNull(message = "Project budget is required")
    @Positive(message = "Project budget must be positive")
    private Double projectBudget;

    @NotNull(message = "Active status is required")
    private Boolean active;

    @NotNull(message = "Created date is required")
    private LocalDate createdDate;

    @OneToMany(mappedBy = "team", cascade = CascadeType.ALL)
    @JsonManagedReference
    private List<ProjectEntity> projects;

    public TeamEntity() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public @NotBlank(message = "Team name is required") String getTeamName() {
        return teamName;
    }

    public void setTeamName(@NotBlank(message = "Team name is required") String teamName) {
        this.teamName = teamName;
    }

    public @NotBlank(message = "Description is required") String getDescription() {
        return description;
    }

    public void setDescription(@NotBlank(message = "Description is required") String description) {
        this.description = description;
    }

    public @NotBlank(message = "Team lead is required") String getTeamLead() {
        return teamLead;
    }

    public void setTeamLead(@NotBlank(message = "Team lead is required") String teamLead) {
        this.teamLead = teamLead;
    }

    public @NotNull(message = "Member count is required")
    @Min(value = 1, message = "Member count must be at least 1")
    Integer getMemberCount() {
        return memberCount;
    }

    public void setMemberCount(
            @NotNull(message = "Member count is required")
            @Min(value = 1, message = "Member count must be at least 1")
            Integer memberCount) {
        this.memberCount = memberCount;
    }

    public @NotNull(message = "Project budget is required")
    @Positive(message = "Project budget must be positive")
    Double getProjectBudget() {
        return projectBudget;
    }

    public void setProjectBudget(
            @NotNull(message = "Project budget is required")
            @Positive(message = "Project budget must be positive")
            Double projectBudget) {
        this.projectBudget = projectBudget;
    }

    public @NotNull(message = "Active status is required") Boolean getActive() {
        return active;
    }

    public void setActive(@NotNull(message = "Active status is required") Boolean active) {
        this.active = active;
    }

    public @NotNull(message = "Created date is required") LocalDate getCreatedDate() {
        return createdDate;
    }

    public void setCreatedDate(
            @NotNull(message = "Created date is required")
            LocalDate createdDate) {
        this.createdDate = createdDate;
    }

    public List<ProjectEntity> getProjects() {
        return projects;
    }

    public void setProjects(List<ProjectEntity> projects) {
        this.projects = projects;
    }
}


package com.example.tasktide.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

@Entity
@Table(name = "projects")
public class ProjectEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Project name is required")
    @Column(nullable = false)
    private String projectName;

    @NotBlank(message = "Client name is required")
    @Column(nullable = false)
    private String clientName;

    @NotBlank(message = "Description is required")
    @Column(nullable = false)
    private String description;

    @NotNull(message = "Budget is required")
    @Positive(message = "Budget must be positive")
    private Double budget;

    @NotBlank(message = "Status is required")
    @Column(nullable = false)
    private String status;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "Completed field is required")
    private Boolean completed;

    @ManyToOne
    @JoinColumn(name = "team_id")
    @JsonBackReference
    private TeamEntity team;

    public ProjectEntity() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public @NotBlank(message = "Project name is required") String getProjectName() {
        return projectName;
    }

    public void setProjectName(@NotBlank(message = "Project name is required") String projectName) {
        this.projectName = projectName;
    }

    public @NotBlank(message = "Client name is required") String getClientName() {
        return clientName;
    }

    public void setClientName(@NotBlank(message = "Client name is required") String clientName) {
        this.clientName = clientName;
    }

    public @NotBlank(message = "Description is required") String getDescription() {
        return description;
    }

    public void setDescription(@NotBlank(message = "Description is required") String description) {
        this.description = description;
    }

    public @NotNull(message = "Budget is required")
    @Positive(message = "Budget must be positive")
    Double getBudget() {
        return budget;
    }

    public void setBudget(
            @NotNull(message = "Budget is required")
            @Positive(message = "Budget must be positive")
            Double budget) {
        this.budget = budget;
    }

    public @NotBlank(message = "Status is required") String getStatus() {
        return status;
    }

    public void setStatus(@NotBlank(message = "Status is required") String status) {
        this.status = status;
    }

    public @NotNull(message = "Start date is required") LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(@NotNull(message = "Start date is required") LocalDate startDate) {
        this.startDate = startDate;
    }

    public @NotNull(message = "Completed field is required") Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(@NotNull(message = "Completed field is required") Boolean completed) {
        this.completed = completed;
    }

    public TeamEntity getTeam() {
        return team;
    }

    public void setTeam(TeamEntity team) {
        this.team = team;
    }
}


package com.example.tasktide.controller;

import com.example.tasktide.entity.ProjectEntity;
import com.example.tasktide.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @PostMapping
    public ProjectEntity saveProject(@Valid @RequestBody ProjectEntity project) {
        return projectService.saveProject(project);
    }

    @GetMapping
    public List<ProjectEntity> getAllProjects() {
        return projectService.getAllProjects();
    }

    @GetMapping("/{id}")
    public ProjectEntity getProjectById(@PathVariable Long id) {
        return projectService.getProjectById(id);
    }

    @PutMapping("/{id}")
    public ProjectEntity updateProject(@PathVariable Long id, @Valid @RequestBody ProjectEntity project) {
        return projectService.updateProject(id, project);
    }

    @PatchMapping("/{id}")
    public ProjectEntity patchProject(@PathVariable Long id, @RequestBody ProjectEntity project) {
        return projectService.patchProject(id, project);
    }

    @DeleteMapping("/{id}")
    public String deleteProject(@PathVariable Long id) {
        return projectService.deleteProject(id);
    }
}
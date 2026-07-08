package com.example.tasktide.service;

import com.example.tasktide.entity.ProjectEntity;
import com.example.tasktide.exception.ProjectNotFoundException;
import com.example.tasktide.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    public ProjectEntity saveProject(ProjectEntity project) {
        return projectRepository.save(project);
    }

    public List<ProjectEntity> getAllProjects() {
        return projectRepository.findAll();
    }

    public ProjectEntity getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + id));
    }

    public ProjectEntity updateProject(Long id, ProjectEntity project) {
        ProjectEntity existingProject = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + id));

        existingProject.setProjectName(project.getProjectName());
        existingProject.setClientName(project.getClientName());
        existingProject.setDescription(project.getDescription());
        existingProject.setBudget(project.getBudget());
        existingProject.setStatus(project.getStatus());
        existingProject.setStartDate(project.getStartDate());
        existingProject.setCompleted(project.getCompleted());
        existingProject.setTeam(project.getTeam());

        return projectRepository.save(existingProject);
    }

    public ProjectEntity patchProject(Long id, ProjectEntity project) {
        ProjectEntity existingProject = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + id));

        if (project.getProjectName() != null)
            existingProject.setProjectName(project.getProjectName());

        if (project.getClientName() != null)
            existingProject.setClientName(project.getClientName());

        if (project.getDescription() != null)
            existingProject.setDescription(project.getDescription());
 
        if (project.getBudget() != null)
            existingProject.setBudget(project.getBudget());

        if (project.getStatus() != null)
            existingProject.setStatus(project.getStatus());

        if (project.getStartDate() != null)
            existingProject.setStartDate(project.getStartDate());

        if (project.getCompleted() != null)
            existingProject.setCompleted(project.getCompleted());

        if (project.getTeam() != null)
            existingProject.setTeam(project.getTeam());

        return projectRepository.save(existingProject);
    }

    public String deleteProject(Long id) {
        ProjectEntity existingProject = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with id: " + id));

        projectRepository.delete(existingProject);
        return "Project deleted successfully";
    }
}
package com.example.tasktide.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.tasktide.entity.SprintEntity;
import com.example.tasktide.exception.SprintNotFoundException;
import com.example.tasktide.repository.SprintRepository;

@Service
public class SprintService {

    @Autowired
    private SprintRepository sprintRepository;

    public SprintEntity saveSprint(SprintEntity sprint) {
        return sprintRepository.save(sprint);
    }

    public List<SprintEntity> getAllSprints() {
        return sprintRepository.findAll();
    }

    public SprintEntity getSprintById(Long id) {
        return sprintRepository.findById(id)
                .orElseThrow(() ->
                        new SprintNotFoundException("Sprint not found with id : " + id));
    }

    public SprintEntity updateSprint(Long id, SprintEntity sprint) {
        sprint.setId(id);
        return sprintRepository.save(sprint);
    }

    public SprintEntity patchSprint(Long id, SprintEntity sprint) {

        SprintEntity existing = getSprintById(id);

        if(sprint.getSprintName()!=null)
            existing.setSprintName(sprint.getSprintName());

        if(sprint.getSprintGoal()!=null)
            existing.setSprintGoal(sprint.getSprintGoal());

        if(sprint.getStartDate()!=null)
            existing.setStartDate(sprint.getStartDate());

        if(sprint.getEndDate()!=null)
            existing.setEndDate(sprint.getEndDate());

        if(sprint.getStatus()!=null)
            existing.setStatus(sprint.getStatus());

        if(sprint.getProject()!=null)
            existing.setProject(sprint.getProject());

        return sprintRepository.save(existing);
    }

    public void deleteSprint(Long id) {
        getSprintById(id);
        sprintRepository.deleteById(id);
    }

}
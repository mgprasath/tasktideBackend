package com.example.tasktide.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.tasktide.entity.SprintEntity;
import com.example.tasktide.service.SprintService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/sprints")
public class SprintController {

    @Autowired
    private SprintService sprintService;

    @PostMapping
    public SprintEntity saveSprint(@Valid @RequestBody SprintEntity sprint){
        return sprintService.saveSprint(sprint);
    }

    @GetMapping
    public List<SprintEntity> getAllSprints(){
        return sprintService.getAllSprints();
    }

    @GetMapping("/{id}")
    public SprintEntity getSprintById(@PathVariable Long id){
        return sprintService.getSprintById(id);
    }

    @PutMapping("/{id}")
    public SprintEntity updateSprint(@PathVariable Long id,
                                     @Valid @RequestBody SprintEntity sprint){
        return sprintService.updateSprint(id,sprint);
    }

    @PatchMapping("/{id}")
    public SprintEntity patchSprint(@PathVariable Long id,
                                    @RequestBody SprintEntity sprint){
        return sprintService.patchSprint(id,sprint);
    }

    @DeleteMapping("/{id}")
    public String deleteSprint(@PathVariable Long id){
        sprintService.deleteSprint(id);
        return "Sprint Deleted Successfully";
    }

}
package com.example.tasktide.controller;

import com.example.tasktide.entity.TeamEntity;
import com.example.tasktide.service.TeamService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
public class TeamController {

    @Autowired
    private TeamService teamService;

    @PostMapping
    public TeamEntity saveTeam(@Valid @RequestBody TeamEntity team) {
        return teamService.saveTeam(team);
    }

    @GetMapping
    public List<TeamEntity> getAllTeams() {
        return teamService.getAllTeams();
    }

    @GetMapping("/{id}")
    public TeamEntity getTeamById(@PathVariable Long id) {
        return teamService.getTeamById(id);
    }

    @PutMapping("/{id}")
    public TeamEntity updateTeam(@PathVariable Long id, @Valid @RequestBody TeamEntity team) {
        return teamService.updateTeam(id, team);
    }

    @PatchMapping("/{id}")
    public TeamEntity patchTeam(@PathVariable Long id, @RequestBody TeamEntity team) {
        return teamService.patchTeam(id, team);
    }

    @DeleteMapping("/{id}")
    public String deleteTeam(@PathVariable Long id) {
        return teamService.deleteTeam(id);
    }
}
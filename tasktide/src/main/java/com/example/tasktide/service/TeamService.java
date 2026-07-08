package com.example.tasktide.service;

import com.example.tasktide.entity.TeamEntity;
import com.example.tasktide.exception.TeamNotFoundException;
import com.example.tasktide.repository.TeamRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TeamService {

    @Autowired
    private TeamRepository teamRepository;

    public TeamEntity saveTeam(TeamEntity team) {
        return teamRepository.save(team);
    }

    public List<TeamEntity> getAllTeams() {
        return teamRepository.findAll();
    }

    public TeamEntity getTeamById(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new TeamNotFoundException("Team not found with id: " + id));
    }

    public TeamEntity updateTeam(Long id, TeamEntity team) {
        TeamEntity existingTeam = teamRepository.findById(id)
                .orElseThrow(() -> new TeamNotFoundException("Team not found with id: " + id));

        existingTeam.setTeamName(team.getTeamName());
        existingTeam.setDescription(team.getDescription());
        existingTeam.setTeamLead(team.getTeamLead());
        existingTeam.setMemberCount(team.getMemberCount());
        existingTeam.setProjectBudget(team.getProjectBudget());
        existingTeam.setActive(team.getActive());
        existingTeam.setCreatedDate(team.getCreatedDate());

        return teamRepository.save(existingTeam);
    }

    public TeamEntity patchTeam(Long id, TeamEntity team) {
        TeamEntity existingTeam = teamRepository.findById(id)
                .orElseThrow(() -> new TeamNotFoundException("Team not found with id: " + id));

        if (team.getTeamName() != null)
            existingTeam.setTeamName(team.getTeamName());

        if (team.getDescription() != null)
            existingTeam.setDescription(team.getDescription());

        if (team.getTeamLead() != null)
            existingTeam.setTeamLead(team.getTeamLead());

        if (team.getMemberCount() != null)
            existingTeam.setMemberCount(team.getMemberCount());

        if (team.getProjectBudget() != null)
            existingTeam.setProjectBudget(team.getProjectBudget());

        if (team.getActive() != null)
            existingTeam.setActive(team.getActive());

        if (team.getCreatedDate() != null)
            existingTeam.setCreatedDate(team.getCreatedDate());

        return teamRepository.save(existingTeam);
    }

    public String deleteTeam(Long id) {
        TeamEntity existingTeam = teamRepository.findById(id)
                .orElseThrow(() -> new TeamNotFoundException("Team not found with id: " + id));

        teamRepository.delete(existingTeam);
        return "Team deleted successfully";
    }
}
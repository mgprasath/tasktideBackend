package com.example.tasktide.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.tasktide.dto.DashboardResponse;
import com.example.tasktide.repository.ProjectRepository;
import com.example.tasktide.repository.TaskRepository;
import com.example.tasktide.repository.TeamRepository;
import com.example.tasktide.repository.UserRepository;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public DashboardResponse getDashboardData() {

        DashboardResponse response = new DashboardResponse();

        response.setTotalUsers(userRepository.count());
        response.setTotalTeams(teamRepository.count());
        response.setTotalProjects(projectRepository.count());
        response.setTotalTasks(taskRepository.count());

        response.setCompletedTasks(taskRepository.countByCompleted(true));
        response.setPendingTasks(taskRepository.countByCompleted(false));

        return response;
    }
}


package com.example.tasktide.dto;

public class DashboardResponse {

    private long totalUsers;
    private long totalTeams;
    private long totalProjects;
    private long totalTasks;
    private long completedTasks;
    private long pendingTasks;

    public DashboardResponse() {
    }

    public DashboardResponse(long totalUsers,
                             long totalTeams,
                             long totalProjects,
                             long totalTasks,
                             long completedTasks,
                             long pendingTasks) {

        this.totalUsers = totalUsers;
        this.totalTeams = totalTeams;
        this.totalProjects = totalProjects;
        this.totalTasks = totalTasks;
        this.completedTasks = completedTasks;
        this.pendingTasks = pendingTasks;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getTotalTeams() {
        return totalTeams;
    }

    public void setTotalTeams(long totalTeams) {
        this.totalTeams = totalTeams;
    }

    public long getTotalProjects() {
        return totalProjects;
    }

    public void setTotalProjects(long totalProjects) {
        this.totalProjects = totalProjects;
    }

    public long getTotalTasks() {
        return totalTasks;
    }

    public void setTotalTasks(long totalTasks) {
        this.totalTasks = totalTasks;
    }

    public long getCompletedTasks() {
        return completedTasks;
    }

    public void setCompletedTasks(long completedTasks) {
        this.completedTasks = completedTasks;
    }

    public long getPendingTasks() {
        return pendingTasks;
    }

    public void setPendingTasks(long pendingTasks) {
        this.pendingTasks = pendingTasks;
    }
}


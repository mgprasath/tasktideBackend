package com.example.tasktide.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

   
    @GetMapping("/status")
    public String reportStatus() {
        return "Report service is running successfully!";
    }

    
    @GetMapping("/dashboard")
    public Map<String, Object> getDashboardReport() {

        Map<String, Object> response = new HashMap<>();

        
        response.put("totalTasks", 120);
        response.put("completedTasks", 85);
        response.put("pendingTasks", 35);
        response.put("activeUsers", 10);

        return response;
    }

    
    @GetMapping("/productivity")
    public Map<String, Object> getProductivityReport() {

        Map<String, Object> response = new HashMap<>();

        response.put("averageCompletionRate", "78%");
        response.put("mostActiveUser", "User123");
        response.put("weeklyGrowth", "+12%");

        return response;
    }
}
package com.example.tasktide.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.tasktide.entity.TaskEntity;
import com.example.tasktide.service.TaskService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping
    public TaskEntity saveTask(@Valid @RequestBody TaskEntity task){
        return taskService.saveTask(task);
    }

    @GetMapping
    public List<TaskEntity> getAllTasks(){
        return taskService.getAllTasks();
    }

    @GetMapping("/{id}")
    public TaskEntity getTaskById(@PathVariable Long id){
        return taskService.getTaskById(id);
    }

    @PutMapping("/{id}")
    public TaskEntity updateTask(@PathVariable Long id,
                                 @Valid @RequestBody TaskEntity task){
        return taskService.updateTask(id,task);
    }

    @PatchMapping("/{id}")
    public TaskEntity patchTask(@PathVariable Long id,
                                @RequestBody TaskEntity task){
        return taskService.patchTask(id,task);
    }

    @DeleteMapping("/{id}")
    public String deleteTask(@PathVariable Long id){
        taskService.deleteTask(id);
        return "Task Deleted Successfully";
    }

}
package com.example.tasktide.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.tasktide.entity.TaskEntity;
import com.example.tasktide.exception.TaskNotFoundException;
import com.example.tasktide.repository.TaskRepository;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    public TaskEntity saveTask(TaskEntity task) {
        return taskRepository.save(task);
    }

    public List<TaskEntity> getAllTasks() {
        return taskRepository.findAll();
    }

    public TaskEntity getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() ->
                        new TaskNotFoundException("Task not found with id : " + id));
    }

    public TaskEntity updateTask(Long id, TaskEntity task) {
        task.setId(id);
        return taskRepository.save(task);
    }

    public TaskEntity patchTask(Long id, TaskEntity task) {

        TaskEntity existingTask = getTaskById(id);

        if(task.getTaskName()!=null)
            existingTask.setTaskName(task.getTaskName());

        if(task.getDescription()!=null)
            existingTask.setDescription(task.getDescription());

        if(task.getPriority()!=null)
            existingTask.setPriority(task.getPriority());

        if(task.getStatus()!=null)
            existingTask.setStatus(task.getStatus());

        if(task.getDueDate()!=null)
            existingTask.setDueDate(task.getDueDate());

        if(task.getCompleted()!=null)
            existingTask.setCompleted(task.getCompleted());

        if(task.getProject()!=null)
            existingTask.setProject(task.getProject());

        return taskRepository.save(existingTask);
    }

    public void deleteTask(Long id) {
        getTaskById(id);
        taskRepository.deleteById(id);
    }

}
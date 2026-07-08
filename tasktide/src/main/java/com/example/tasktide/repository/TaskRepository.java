package com.example.tasktide.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.tasktide.entity.TaskEntity;

public interface TaskRepository extends JpaRepository<TaskEntity, Long> {

    long countByCompleted(Boolean completed);

}


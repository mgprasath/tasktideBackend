package com.example.tasktide.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.tasktide.entity.ProjectEntity;

public interface ProjectRepository extends JpaRepository<ProjectEntity, Long> {
}
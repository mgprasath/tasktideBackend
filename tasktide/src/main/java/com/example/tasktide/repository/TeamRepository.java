package com.example.tasktide.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.tasktide.entity.TeamEntity;

public interface TeamRepository extends JpaRepository<TeamEntity, Long> {
} 
package com.example.tasktide.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.tasktide.entity.SprintEntity;

public interface SprintRepository extends JpaRepository<SprintEntity, Long> {

}
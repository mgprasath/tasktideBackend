package com.example.tasktide.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.tasktide.entity.CommentEntity;

public interface CommentRepository extends JpaRepository<CommentEntity, Long>{

}
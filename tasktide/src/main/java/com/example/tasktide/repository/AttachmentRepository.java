package com.example.tasktide.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.tasktide.entity.AttachmentEntity;

public interface AttachmentRepository extends JpaRepository<AttachmentEntity, Long> {

}
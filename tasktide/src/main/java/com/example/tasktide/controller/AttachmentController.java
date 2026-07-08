package com.example.tasktide.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.tasktide.entity.AttachmentEntity;
import com.example.tasktide.service.AttachmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/attachments")
public class AttachmentController {

    @Autowired
    private AttachmentService attachmentService;

    @PostMapping
    public AttachmentEntity saveAttachment(@Valid @RequestBody AttachmentEntity attachment){
        return attachmentService.saveAttachment(attachment);
    }

    @GetMapping
    public List<AttachmentEntity> getAllAttachments(){
        return attachmentService.getAllAttachments();
    }

    @GetMapping("/{id}")
    public AttachmentEntity getAttachmentById(@PathVariable Long id){
        return attachmentService.getAttachmentById(id);
    }

    @PutMapping("/{id}")
    public AttachmentEntity updateAttachment(@PathVariable Long id,
                                             @Valid @RequestBody AttachmentEntity attachment){
        return attachmentService.updateAttachment(id, attachment);
    }

    @PatchMapping("/{id}")
    public AttachmentEntity patchAttachment(@PathVariable Long id,
                                            @RequestBody AttachmentEntity attachment){
        return attachmentService.patchAttachment(id, attachment);
    }

    @DeleteMapping("/{id}")
    public String deleteAttachment(@PathVariable Long id){
        attachmentService.deleteAttachment(id);
        return "Attachment Deleted Successfully";
    }

}
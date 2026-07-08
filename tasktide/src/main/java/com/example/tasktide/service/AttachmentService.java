package com.example.tasktide.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.tasktide.entity.AttachmentEntity;
import com.example.tasktide.exception.AttachmentNotFoundException;
import com.example.tasktide.repository.AttachmentRepository;

@Service
public class AttachmentService {

    @Autowired
    private AttachmentRepository attachmentRepository;

    public AttachmentEntity saveAttachment(AttachmentEntity attachment){
        return attachmentRepository.save(attachment);
    }

    public List<AttachmentEntity> getAllAttachments(){
        return attachmentRepository.findAll();
    }

    public AttachmentEntity getAttachmentById(Long id){
        return attachmentRepository.findById(id)
                .orElseThrow(() ->
                        new AttachmentNotFoundException("Attachment not found with id : " + id));
    }

    public AttachmentEntity updateAttachment(Long id, AttachmentEntity attachment){
        attachment.setId(id);
        return attachmentRepository.save(attachment);
    }

    public AttachmentEntity patchAttachment(Long id, AttachmentEntity attachment){

        AttachmentEntity existing = getAttachmentById(id);

        if(attachment.getFileName()!=null)
            existing.setFileName(attachment.getFileName());

        if(attachment.getFileType()!=null)
            existing.setFileType(attachment.getFileType());

        if(attachment.getFilePath()!=null)
            existing.setFilePath(attachment.getFilePath());

        if(attachment.getFileSize()!=null)
            existing.setFileSize(attachment.getFileSize());

        if(attachment.getTask()!=null)
            existing.setTask(attachment.getTask());

        return attachmentRepository.save(existing);
    }

    public void deleteAttachment(Long id){
        getAttachmentById(id);
        attachmentRepository.deleteById(id);
    }

}
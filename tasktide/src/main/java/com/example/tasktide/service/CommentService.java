package com.example.tasktide.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.tasktide.entity.CommentEntity;
import com.example.tasktide.exception.CommentNotFoundException;
import com.example.tasktide.repository.CommentRepository;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    public CommentEntity saveComment(CommentEntity comment){
        return commentRepository.save(comment);
    }

    public List<CommentEntity> getAllComments(){
        return commentRepository.findAll();
    }

    public CommentEntity getCommentById(Long id){
        return commentRepository.findById(id)
                .orElseThrow(() ->
                        new CommentNotFoundException("Comment not found with id : " + id));
    }

    public CommentEntity updateComment(Long id, CommentEntity comment){
        comment.setId(id);
        return commentRepository.save(comment);
    }

    public CommentEntity patchComment(Long id, CommentEntity comment){

        CommentEntity existing = getCommentById(id);

        if(comment.getComment()!=null)
            existing.setComment(comment.getComment());

        if(comment.getCreatedAt()!=null)
            existing.setCreatedAt(comment.getCreatedAt());

        if(comment.getTask()!=null)
            existing.setTask(comment.getTask());

        if(comment.getUser()!=null)
            existing.setUser(comment.getUser());

        return commentRepository.save(existing);
    }

    public void deleteComment(Long id){
        getCommentById(id);
        commentRepository.deleteById(id);
    }

}
package com.example.tasktide.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.tasktide.entity.CommentEntity;
import com.example.tasktide.service.CommentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @PostMapping
    public CommentEntity saveComment(@Valid @RequestBody CommentEntity comment){
        return commentService.saveComment(comment);
    }

    @GetMapping
    public List<CommentEntity> getAllComments(){
        return commentService.getAllComments();
    }

    @GetMapping("/{id}")
    public CommentEntity getCommentById(@PathVariable Long id){
        return commentService.getCommentById(id);
    }

    @PutMapping("/{id}")
    public CommentEntity updateComment(@PathVariable Long id,
                                       @Valid @RequestBody CommentEntity comment){
        return commentService.updateComment(id,comment);
    }

    @PatchMapping("/{id}")
    public CommentEntity patchComment(@PathVariable Long id,
                                      @RequestBody CommentEntity comment){
        return commentService.patchComment(id,comment);
    }

    @DeleteMapping("/{id}")
    public String deleteComment(@PathVariable Long id){
        commentService.deleteComment(id);
        return "Comment Deleted Successfully";
    }

}
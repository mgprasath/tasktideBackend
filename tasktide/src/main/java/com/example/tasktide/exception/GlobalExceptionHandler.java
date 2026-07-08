package com.example.tasktide.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<?> handleUserNotFoundException(UserNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
    }

    @ExceptionHandler(TeamNotFoundException.class)
    public ResponseEntity<?> handleTeamNotFoundException(TeamNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
    }

    @ExceptionHandler(ProjectNotFoundException.class)
    public ResponseEntity<?> handleProjectNotFoundException(ProjectNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationException(MethodArgumentNotValidException e) {
        Map<String, String> errors = new HashMap<>();

        e.getBindingResult().getFieldErrors().forEach(error -> {
            errors.put(error.getField(), error.getDefaultMessage());
        });

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errors);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneralException(Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Something went wrong: " + e.getMessage());
    }

    @ExceptionHandler(TaskNotFoundException.class)
public ResponseEntity<?> handleTaskNotFound(TaskNotFoundException e){
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(e.getMessage());
}
@ExceptionHandler(SprintNotFoundException.class)
public ResponseEntity<?> handleSprintNotFoundException(SprintNotFoundException e) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(e.getMessage());
}
@ExceptionHandler(CommentNotFoundException.class)
public ResponseEntity<?> handleCommentNotFound(CommentNotFoundException e){
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(e.getMessage());
}
@ExceptionHandler(AttachmentNotFoundException.class)
public ResponseEntity<?> handleAttachmentNotFound(AttachmentNotFoundException e){
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(e.getMessage());
}
}
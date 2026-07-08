package com.example.tasktide.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.tasktide.entity.UserEntity;
import com.example.tasktide.exception.UserNotFoundException;
import com.example.tasktide.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public UserEntity saveUser(UserEntity user) {

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    public List<UserEntity> getAllUsers() {
        return userRepository.findAll();
    }

    public UserEntity getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id : " + id));
    }

    public UserEntity updateUser(Long id, UserEntity user) {

        UserEntity existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id : " + id));

        existingUser.setUsername(user.getUsername());

        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            existingUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }

        existingUser.setFullName(user.getFullName());
        existingUser.setEmail(user.getEmail());
        existingUser.setAge(user.getAge());
        existingUser.setSalary(user.getSalary());
        existingUser.setActive(user.getActive());

        return userRepository.save(existingUser);
    }

    public UserEntity patchUser(Long id, UserEntity user) {

        UserEntity existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id : " + id));

        if (user.getUsername() != null)
            existingUser.setUsername(user.getUsername());

        if (user.getPassword() != null && !user.getPassword().isBlank())
            existingUser.setPassword(passwordEncoder.encode(user.getPassword()));

        if (user.getFullName() != null)
            existingUser.setFullName(user.getFullName());

        if (user.getEmail() != null)
            existingUser.setEmail(user.getEmail());

        if (user.getAge() != null)
            existingUser.setAge(user.getAge());

        if (user.getSalary() != null)
            existingUser.setSalary(user.getSalary());

        if (user.getActive() != null)
            existingUser.setActive(user.getActive());

        return userRepository.save(existingUser);
    }

    public String deleteUser(Long id) {

        UserEntity existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id : " + id));

        userRepository.delete(existingUser);

        return "User deleted successfully.";
    }
}
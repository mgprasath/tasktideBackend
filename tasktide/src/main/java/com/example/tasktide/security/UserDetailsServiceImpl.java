package com.example.tasktide.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import com.example.tasktide.entity.UserEntity;
import com.example.tasktide.repository.UserRepository;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        System.out.println("Login username = " + username);

        UserEntity user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User Not Found"));

        System.out.println("Database username = " + user.getUsername());
        System.out.println("Database password = " + user.getPassword());

        return UserDetailsImpl.build(user);
    }
}
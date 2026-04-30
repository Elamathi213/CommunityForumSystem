package com.forum.service;

import com.forum.dto.response.*;
import com.forum.entity.*;
import com.forum.exception.*;
import com.forum.repository.*;
import com.forum.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    public User getCurrentUser() {
        UserDetailsImpl ud = (UserDetailsImpl) SecurityContextHolder
            .getContext().getAuthentication().getPrincipal();
        return userRepository.findById(ud.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return mapToResponse(user);
    }

    public UserResponse getMyProfile() {
        return mapToResponse(getCurrentUser());
    }

    @Transactional
    public UserResponse updateProfile(String name, String bio) {
        User user = getCurrentUser();
        if (name != null && !name.isBlank()) user.setName(name);
        if (bio != null) user.setBio(bio);
        return mapToResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse uploadProfileImage(MultipartFile file) throws IOException {
        User user = getCurrentUser();
        String uploadDir = "uploads/profiles/";
        Files.createDirectories(Paths.get(uploadDir));
        String filename = user.getId() + "_" + file.getOriginalFilename();
        Path path = Paths.get(uploadDir + filename);
        Files.write(path, file.getBytes());
        user.setProfileImage("/uploads/profiles/" + filename);
        return mapToResponse(userRepository.save(user));
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public ApiResponse blockUser(Long id, boolean block) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setBlocked(block);
        userRepository.save(user);
        return new ApiResponse(true, block ? "User blocked successfully" : "User unblocked successfully");
    }

    public UserResponse mapToResponse(User user) {
        String role = user.getRoles().stream()
            .map(r -> r.getName().name())
            .filter(n -> n.equals("ROLE_ADMIN"))
            .findFirst()
            .orElse("ROLE_USER");

        return UserResponse.builder()
            .id(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .name(user.getName())
            .bio(user.getBio())
            .profileImage(user.getProfileImage())
            .blocked(user.isBlocked())
            .role(role)
            .createdAt(user.getCreatedAt())
            .build();
    }
}

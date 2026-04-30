package com.forum.controller;
import com.forum.dto.response.*;
import com.forum.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMyProfile() {
        return ResponseEntity.ok(userService.getMyProfile());
    }
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }
    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String bio) {
        return ResponseEntity.ok(userService.updateProfile(name, bio));
    }
    @PostMapping("/me/avatar")
    public ResponseEntity<UserResponse> uploadAvatar(@RequestParam("file") MultipartFile file)
            throws IOException {
        return ResponseEntity.ok(userService.uploadProfileImage(file));
    }
}

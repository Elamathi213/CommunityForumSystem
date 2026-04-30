package com.forum.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private String name;
    private String bio;
    private String profileImage;
    private boolean blocked;
    private String role;
    private LocalDateTime createdAt;
}

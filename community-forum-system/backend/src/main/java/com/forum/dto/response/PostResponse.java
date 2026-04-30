package com.forum.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
public class PostResponse {
    private Long id;
    private String title;
    private String description;
    private String authorUsername;
    private Long authorId;
    private String categoryName;
    private Long categoryId;
    private long likeCount;
    private long commentCount;
    private boolean likedByCurrentUser;
    private boolean bookmarkedByCurrentUser;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

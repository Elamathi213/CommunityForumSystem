package com.forum.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
public class NotificationResponse {
    private Long id;
    private String message;
    private String type;
    private Long postId;
    private String actorUsername;
    private boolean read;
    private LocalDateTime createdAt;
}

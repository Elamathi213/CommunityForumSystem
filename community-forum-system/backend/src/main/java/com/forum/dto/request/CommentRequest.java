package com.forum.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
public class CommentRequest {
    @NotBlank @Size(min = 1, max = 2000)
    private String content;

    private Long parentId;
}

package com.forum.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
public class PostRequest {
    @NotBlank @Size(min = 5, max = 200)
    private String title;

    @NotBlank @Size(min = 10)
    private String description;

    private Long categoryId;
}

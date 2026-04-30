package com.forum.dto.response;

import lombok.*;

@Data
@AllArgsConstructor
public class ApiResponse {
    private boolean success;
    private String message;
}

package com.forum.dto.response;

import lombok.*;
import java.util.List;

@Data
@Builder
public class AdminStatsResponse {
    private long totalUsers;
    private long totalPosts;
    private long totalComments;
    private List<UserResponse> mostActiveUsers;
}

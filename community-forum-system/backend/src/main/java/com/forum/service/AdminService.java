package com.forum.service;

import com.forum.dto.response.*;
import com.forum.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final UserService userService;

    public AdminStatsResponse getStats() {
        return AdminStatsResponse.builder()
            .totalUsers(userRepository.count())
            .totalPosts(postRepository.count())
            .totalComments(commentRepository.count())
            .mostActiveUsers(
                userRepository.findMostActiveUsers(PageRequest.of(0, 5))
                    .stream()
                    .map(userService::mapToResponse)
                    .collect(Collectors.toList())
            )
            .build();
    }
}

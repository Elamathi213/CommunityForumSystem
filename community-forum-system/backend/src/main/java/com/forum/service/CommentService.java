package com.forum.service;

import com.forum.dto.request.CommentRequest;
import com.forum.dto.response.*;
import com.forum.entity.*;
import com.forum.exception.*;
import com.forum.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {
    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    @Transactional
    public CommentResponse addComment(Long postId, CommentRequest req) {
        User author = userService.getCurrentUser();
        Post post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found"));

        Comment parent = null;
        if (req.getParentId() != null) {
            parent = commentRepository.findById(req.getParentId())
                .orElseThrow(() -> new ResourceNotFoundException("Parent comment not found"));
        }

        Comment comment = Comment.builder()
            .content(req.getContent())
            .author(author)
            .post(post)
            .parent(parent)
            .build();

        Comment saved = commentRepository.save(comment);

        // Notify post author about comment
        if (!post.getAuthor().getId().equals(author.getId())) {
            notificationService.createNotification(
                post.getAuthor(), author,
                author.getUsername() + " commented on your post: \"" + post.getTitle() + "\"",
                "COMMENT", postId
            );
        }
        // Notify parent comment author about reply
        if (parent != null && !parent.getAuthor().getId().equals(author.getId())) {
            notificationService.createNotification(
                parent.getAuthor(), author,
                author.getUsername() + " replied to your comment",
                "REPLY", postId
            );
        }

        return mapToResponse(saved);
    }

    @Transactional
    public CommentResponse updateComment(Long id, CommentRequest req) {
        Comment comment = getOrThrow(id);
        User current = userService.getCurrentUser();
        if (!comment.getAuthor().getId().equals(current.getId()))
            throw new BadRequestException("You can only edit your own comments");
        comment.setContent(req.getContent());
        return mapToResponse(commentRepository.save(comment));
    }

    @Transactional
    public void deleteComment(Long id) {
        Comment comment = getOrThrow(id);
        User current = userService.getCurrentUser();
        boolean isAdmin = current.getRoles().stream()
            .anyMatch(r -> r.getName() == Role.ERole.ROLE_ADMIN);
        if (!comment.getAuthor().getId().equals(current.getId()) && !isAdmin)
            throw new BadRequestException("You can only delete your own comments");
        commentRepository.delete(comment);
    }

    public List<CommentResponse> getCommentsForPost(Long postId) {
        Post post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        return commentRepository.findByPostAndParentIsNullOrderByCreatedAtAsc(post)
            .stream()
            .map(this::mapToResponseWithReplies)
            .collect(Collectors.toList());
    }

    private Comment getOrThrow(Long id) {
        return commentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));
    }

    private CommentResponse mapToResponse(Comment c) {
        return CommentResponse.builder()
            .id(c.getId())
            .content(c.getContent())
            .authorUsername(c.getAuthor().getUsername())
            .authorId(c.getAuthor().getId())
            .parentId(c.getParent() != null ? c.getParent().getId() : null)
            .createdAt(c.getCreatedAt())
            .updatedAt(c.getUpdatedAt())
            .build();
    }

    private CommentResponse mapToResponseWithReplies(Comment c) {
        CommentResponse resp = mapToResponse(c);
        resp.setReplies(
            c.getReplies().stream()
                .map(this::mapToResponseWithReplies)
                .collect(Collectors.toList())
        );
        return resp;
    }
}

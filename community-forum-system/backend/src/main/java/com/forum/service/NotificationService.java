package com.forum.service;

import com.forum.dto.response.NotificationResponse;
import com.forum.entity.*;
import com.forum.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserService userService;

    public void createNotification(User recipient, User actor, String message, String type, Long postId) {
        Notification n = Notification.builder()
            .recipient(recipient)
            .actor(actor)
            .message(message)
            .type(type)
            .postId(postId)
            .build();
        notificationRepository.save(n);
    }

    public Page<NotificationResponse> getMyNotifications(int page, int size) {
        User user = userService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size);
        return notificationRepository
            .findByRecipientOrderByCreatedAtDesc(user, pageable)
            .map(this::mapToResponse);
    }

    public long getUnreadCount() {
        User user = userService.getCurrentUser();
        return notificationRepository.countByRecipientAndReadFalse(user);
    }

    @Transactional
    public void markAllRead() {
        User user = userService.getCurrentUser();
        notificationRepository.markAllReadForUser(user);
    }

    private NotificationResponse mapToResponse(Notification n) {
        return NotificationResponse.builder()
            .id(n.getId())
            .message(n.getMessage())
            .type(n.getType())
            .postId(n.getPostId())
            .actorUsername(n.getActor() != null ? n.getActor().getUsername() : null)
            .read(n.isRead())
            .createdAt(n.getCreatedAt())
            .build();
    }
}

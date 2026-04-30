package com.forum.service;

import com.forum.dto.request.PostRequest;
import com.forum.dto.response.*;
import com.forum.entity.*;
import com.forum.exception.*;
import com.forum.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PostService {
    private final PostRepository postRepository;
    private final CategoryRepository categoryRepository;
    private final LikeRepository likeRepository;
    private final BookmarkRepository bookmarkRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    @Transactional
    public PostResponse createPost(PostRequest req) {
        User author = userService.getCurrentUser();
        Category category = req.getCategoryId() != null
            ? categoryRepository.findById(req.getCategoryId()).orElse(null)
            : null;
        Post post = Post.builder()
            .title(req.getTitle())
            .description(req.getDescription())
            .author(author)
            .category(category)
            .build();
        return mapToResponse(postRepository.save(post), author);
    }

    @Transactional
    public PostResponse updatePost(Long id, PostRequest req) {
        Post post = getPostOrThrow(id);
        User current = userService.getCurrentUser();
        if (!post.getAuthor().getId().equals(current.getId()))
            throw new BadRequestException("You can only edit your own posts");
        post.setTitle(req.getTitle());
        post.setDescription(req.getDescription());
        post.setCategory(req.getCategoryId() != null
            ? categoryRepository.findById(req.getCategoryId()).orElse(null) : null);
        return mapToResponse(postRepository.save(post), current);
    }

    @Transactional
    public void deletePost(Long id) {
        Post post = getPostOrThrow(id);
        User current = userService.getCurrentUser();
        boolean isAdmin = current.getRoles().stream()
            .anyMatch(r -> r.getName() == Role.ERole.ROLE_ADMIN);
        if (!post.getAuthor().getId().equals(current.getId()) && !isAdmin)
            throw new BadRequestException("You can only delete your own posts");
        postRepository.delete(post);
    }

    public Page<PostResponse> getAllPosts(int page, int size, String sort, Long categoryId, String search) {
        User current = tryGetCurrentUser();
        Pageable pageable = "popular".equals(sort)
            ? PageRequest.of(page, size)
            : PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Post> posts;
        if (search != null && !search.isBlank()) {
            posts = postRepository.searchPosts(search, pageable);
        } else if (categoryId != null) {
            Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            posts = "popular".equals(sort)
                ? postRepository.findByCategoryOrderByPopularity(category, pageable)
                : postRepository.findByCategory(category, pageable);
        } else if ("popular".equals(sort)) {
            posts = postRepository.findAllByPopularity(pageable);
        } else {
            posts = postRepository.findAll(pageable);
        }
        return posts.map(p -> mapToResponse(p, current));
    }

    public PostResponse getPost(Long id) {
        return mapToResponse(getPostOrThrow(id), tryGetCurrentUser());
    }

    public Page<PostResponse> getUserPosts(Long userId, int page, int size) {
        User author = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return postRepository.findByAuthor(author, pageable)
            .map(p -> mapToResponse(p, tryGetCurrentUser()));
    }

    @Transactional
    public ApiResponse toggleLike(Long postId) {
        User user = userService.getCurrentUser();
        Post post = getPostOrThrow(postId);
        Optional<Like> existing = likeRepository.findByUserAndPost(user, post);
        if (existing.isPresent()) {
            likeRepository.delete(existing.get());
            return new ApiResponse(true, "Post unliked");
        }
        likeRepository.save(Like.builder().user(user).post(post).build());
        if (!post.getAuthor().getId().equals(user.getId())) {
            notificationService.createNotification(
                post.getAuthor(), user,
                user.getUsername() + " liked your post: " + post.getTitle(),
                "LIKE", postId);
        }
        return new ApiResponse(true, "Post liked");
    }

    @Transactional
    public ApiResponse toggleBookmark(Long postId) {
        User user = userService.getCurrentUser();
        Post post = getPostOrThrow(postId);
        Optional<Bookmark> existing = bookmarkRepository.findByUserAndPost(user, post);
        if (existing.isPresent()) {
            bookmarkRepository.delete(existing.get());
            return new ApiResponse(true, "Bookmark removed");
        }
        bookmarkRepository.save(Bookmark.builder().user(user).post(post).build());
        return new ApiResponse(true, "Post bookmarked");
    }

    public Page<PostResponse> getBookmarkedPosts(int page, int size) {
        User user = userService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return bookmarkRepository.findByUser(user, pageable)
            .map(b -> mapToResponse(b.getPost(), user));
    }

    private Post getPostOrThrow(Long id) {
        return postRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
    }

    private User tryGetCurrentUser() {
        try { return userService.getCurrentUser(); } catch (Exception e) { return null; }
    }

    private PostResponse mapToResponse(Post post, User currentUser) {
        boolean liked = currentUser != null && likeRepository.existsByUserAndPost(currentUser, post);
        boolean bookmarked = currentUser != null && bookmarkRepository.existsByUserAndPost(currentUser, post);
        return PostResponse.builder()
            .id(post.getId())
            .title(post.getTitle())
            .description(post.getDescription())
            .authorUsername(post.getAuthor().getUsername())
            .authorId(post.getAuthor().getId())
            .categoryName(post.getCategory() != null ? post.getCategory().getName() : null)
            .categoryId(post.getCategory() != null ? post.getCategory().getId() : null)
            .likeCount(post.getLikes().size())
            .commentCount(post.getComments().size())
            .likedByCurrentUser(liked)
            .bookmarkedByCurrentUser(bookmarked)
            .createdAt(post.getCreatedAt())
            .updatedAt(post.getUpdatedAt())
            .build();
    }
}

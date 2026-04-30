package com.forum.controller;
import com.forum.dto.request.PostRequest;
import com.forum.dto.response.*;
import com.forum.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {
    private final PostService postService;
    @GetMapping
    public ResponseEntity<Page<PostResponse>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "latest") String sort,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(postService.getAllPosts(page, size, sort, categoryId, search));
    }
    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> getPost(@PathVariable Long id) {
        return ResponseEntity.ok(postService.getPost(id));
    }
    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<PostResponse>> getUserPosts(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(postService.getUserPosts(userId, page, size));
    }
    @GetMapping("/bookmarked")
    public ResponseEntity<Page<PostResponse>> getBookmarked(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(postService.getBookmarkedPosts(page, size));
    }
    @PostMapping
    public ResponseEntity<PostResponse> createPost(@Valid @RequestBody PostRequest req) {
        return ResponseEntity.ok(postService.createPost(req));
    }
    @PutMapping("/{id}")
    public ResponseEntity<PostResponse> updatePost(
            @PathVariable Long id, @Valid @RequestBody PostRequest req) {
        return ResponseEntity.ok(postService.updatePost(id, req));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deletePost(@PathVariable Long id) {
        postService.deletePost(id);
        return ResponseEntity.ok(new ApiResponse(true, "Post deleted successfully"));
    }
    @PostMapping("/{id}/like")
    public ResponseEntity<ApiResponse> toggleLike(@PathVariable Long id) {
        return ResponseEntity.ok(postService.toggleLike(id));
    }
    @PostMapping("/{id}/bookmark")
    public ResponseEntity<ApiResponse> toggleBookmark(@PathVariable Long id) {
        return ResponseEntity.ok(postService.toggleBookmark(id));
    }
}

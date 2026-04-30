package com.forum.repository;

import com.forum.entity.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    Page<Post> findByCategory(Category category, Pageable pageable);
    Page<Post> findByAuthor(User author, Pageable pageable);

    @Query("SELECT p FROM Post p WHERE LOWER(p.title) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%',:q,'%'))")
    Page<Post> searchPosts(@Param("q") String query, Pageable pageable);

    @Query("SELECT p FROM Post p ORDER BY SIZE(p.likes) DESC")
    Page<Post> findAllByPopularity(Pageable pageable);

    @Query("SELECT p FROM Post p WHERE p.category = :cat ORDER BY SIZE(p.likes) DESC")
    Page<Post> findByCategoryOrderByPopularity(@Param("cat") Category category, Pageable pageable);
}

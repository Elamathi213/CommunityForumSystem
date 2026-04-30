package com.forum.repository;
import com.forum.entity.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    @Query("SELECT u FROM User u WHERE u.username LIKE %:q% OR u.email LIKE %:q%")
    List<User> searchUsers(@Param("q") String query);
    @Query("SELECT u FROM User u ORDER BY SIZE(u.posts) DESC")
    List<User> findMostActiveUsers(Pageable pageable);
}

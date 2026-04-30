-- ============================================================
--  Community Forum System — MySQL Schema (FIXED)
-- ============================================================

CREATE DATABASE IF NOT EXISTS community_forum
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE community_forum;

-- ----------------------------------------------------------
-- ROLES
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(20) UNIQUE NOT NULL
);

-- ----------------------------------------------------------
-- USERS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  UNIQUE NOT NULL,
    email         VARCHAR(100) UNIQUE NOT NULL,
    password      VARCHAR(255)        NOT NULL,
    name          VARCHAR(100),
    bio           VARCHAR(500),
    profile_image VARCHAR(255),
    enabled       BOOLEAN NOT NULL DEFAULT TRUE,
    blocked       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at    DATETIME,
    INDEX idx_user_email    (email),
    INDEX idx_user_username (username)
);

-- ----------------------------------------------------------
-- USER ↔ ROLE (junction)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- CATEGORIES
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(255)
);

-- ----------------------------------------------------------
-- POSTS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    description TEXT         NOT NULL,
    author_id   BIGINT       NOT NULL,
    category_id BIGINT,
    created_at  DATETIME,
    updated_at  DATETIME,
    CONSTRAINT fk_post_author   FOREIGN KEY (author_id)   REFERENCES users      (id) ON DELETE CASCADE,
    CONSTRAINT fk_post_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
    INDEX idx_post_title   (title),
    INDEX idx_post_created (created_at)
);

-- ----------------------------------------------------------
-- COMMENTS  (self-referencing for nested replies)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS comments (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    content    TEXT   NOT NULL,
    author_id  BIGINT NOT NULL,
    post_id    BIGINT NOT NULL,
    parent_id  BIGINT,
    created_at DATETIME,
    updated_at DATETIME,
    CONSTRAINT fk_comment_author FOREIGN KEY (author_id) REFERENCES users    (id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_post   FOREIGN KEY (post_id)   REFERENCES posts    (id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_parent FOREIGN KEY (parent_id) REFERENCES comments (id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- LIKES
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS likes (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    post_id BIGINT NOT NULL,
    UNIQUE KEY uq_like (user_id, post_id),
    CONSTRAINT fk_like_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_like_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- BOOKMARKS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookmarks (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    post_id BIGINT NOT NULL,
    UNIQUE KEY uq_bookmark (user_id, post_id),
    CONSTRAINT fk_bm_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_bm_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- NOTIFICATIONS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id      BIGINT       NOT NULL,
    actor_id          BIGINT,
    message           VARCHAR(500) NOT NULL,
    notification_type VARCHAR(50),
    post_id           BIGINT,
    is_read           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at        DATETIME,
    CONSTRAINT fk_notif_recipient FOREIGN KEY (recipient_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_actor     FOREIGN KEY (actor_id)     REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_notif_recipient (recipient_id)
);

-- ----------------------------------------------------------
-- SEED DATA
-- ----------------------------------------------------------
INSERT IGNORE INTO roles (name) VALUES ('ROLE_USER'), ('ROLE_ADMIN');

-- ✅ FIXED: Correct BCrypt hash for password "admin123"
INSERT IGNORE INTO users (username, email, password, name, bio, enabled, blocked, created_at)
VALUES (
  'admin',
  'admin@forum.com',
  '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi',
  'Forum Administrator',
  'System administrator',
  TRUE,
  FALSE,
  NOW()
);

-- Admin-ku ROLE_USER + ROLE_ADMIN assign pannunga
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
CROSS JOIN roles r
WHERE u.username = 'admin';

-- Default categories
INSERT IGNORE INTO categories (name, description) VALUES
  ('General',    'General discussions'),
  ('Technology', 'Technology discussions'),
  ('Science',    'Science discussions'),
  ('Sports',     'Sports discussions'),
  ('Gaming',     'Gaming discussions'),
  ('Music',      'Music discussions'),
  ('Art',        'Art discussions'),
  ('Politics',   'Politics discussions'),
  ('Health',     'Health discussions'),
  ('Education',  'Education discussions');
# Community Forum System

A full-stack forum application built with Spring Boot (Java 17) + React (Vite).

---

## Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Frontend  | React 18, Vite, Axios, React Router v6, Tailwind CSS |
| Backend   | Spring Boot 3.2, Spring MVC, Spring Security, Hibernate JPA |
| Auth      | JWT (jjwt 0.11), BCrypt                       |
| Database  | MySQL 8                                       |

---

## Features

- ✅ JWT Authentication (Register / Login / Forgot Password)
- ✅ Role-based access control (ADMIN / USER)
- ✅ Post creation, editing, deletion with pagination & sorting
- ✅ Like / Dislike system
- ✅ Bookmark posts
- ✅ Nested comments (replies)
- ✅ Category management
- ✅ Search & filter posts
- ✅ Notifications (comment, reply, like)
- ✅ User profiles with avatar upload
- ✅ Admin dashboard (stats, block users, manage categories)
- ✅ Global exception handling & validation
- ✅ DTO pattern throughout

---

## Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8+

---

## Setup & Run

### 1. Create the Database

```sql
CREATE DATABASE community_forum CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or run the provided schema:
```bash
mysql -u root -p < database/schema.sql
```

---

### 2. Configure the Backend

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/community_forum?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

---

### 3. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

On first start, Spring Boot auto-creates tables and seeds:
- Roles: `ROLE_USER`, `ROLE_ADMIN`
- Admin account: username `admin`, password `admin123`
- 10 default categories

Backend runs on → **http://localhost:8080**

---

### 4. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on → **http://localhost:5173**

The Vite dev proxy forwards `/api/*` requests to `http://localhost:8080`.

---

## Default Accounts

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | ADMIN |

---

## API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/forgot-password?email=` | Forgot password (console mock) |

### Users
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/users/me` | User | Get own profile |
| GET | `/api/users/{id}` | Public | Get user by ID |
| PUT | `/api/users/me?name=&bio=` | User | Update profile |
| POST | `/api/users/me/avatar` | User | Upload avatar (multipart) |

### Posts
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/posts` | Public | List posts (page, size, sort, categoryId, search) |
| GET | `/api/posts/{id}` | Public | Get single post |
| GET | `/api/posts/user/{userId}` | Public | Get user's posts |
| GET | `/api/posts/bookmarked` | User | Get bookmarked posts |
| POST | `/api/posts` | User | Create post |
| PUT | `/api/posts/{id}` | User (owner) | Update post |
| DELETE | `/api/posts/{id}` | User (owner) / Admin | Delete post |
| POST | `/api/posts/{id}/like` | User | Toggle like |
| POST | `/api/posts/{id}/bookmark` | User | Toggle bookmark |

### Comments
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/posts/{postId}/comments` | Public | Get comments with replies |
| POST | `/api/posts/{postId}/comments` | User | Add comment (parentId optional for replies) |
| PUT | `/api/comments/{id}` | User (owner) | Edit comment |
| DELETE | `/api/comments/{id}` | User (owner) / Admin | Delete comment |

### Categories
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/categories` | Public | List all categories |
| POST | `/api/categories?name=&description=` | Admin | Create category |
| DELETE | `/api/categories/{id}` | Admin | Delete category |

### Notifications
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/notifications` | User | Get notifications (paginated) |
| GET | `/api/notifications/unread-count` | User | Unread count |
| POST | `/api/notifications/mark-all-read` | User | Mark all as read |

### Admin
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | All users |
| PUT | `/api/admin/users/{id}/block?block=` | Admin | Block/unblock user |
| DELETE | `/api/admin/posts/{id}` | Admin | Delete any post |

---

## Project Structure

```
community-forum-system/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/forum/
│       │   ├── CommunityForumApplication.java
│       │   ├── config/          # SecurityConfig, DataInitializer
│       │   ├── controller/      # REST controllers
│       │   ├── dto/
│       │   │   ├── request/     # RegisterRequest, LoginRequest, ...
│       │   │   └── response/    # AuthResponse, PostResponse, ...
│       │   ├── entity/          # User, Post, Comment, Like, ...
│       │   ├── exception/       # GlobalExceptionHandler
│       │   ├── repository/      # Spring Data JPA repos
│       │   ├── security/        # JwtUtils, JwtAuthFilter, UserDetailsImpl
│       │   └── service/         # Business logic
│       └── resources/
│           └── application.properties
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── context/             # AuthContext
│       ├── services/            # api.js (Axios)
│       ├── components/          # Navbar, PostCard, CommentTree
│       └── pages/               # All page components
│
└── database/
    └── schema.sql
```

---

## Production Build

```bash
# Build frontend
cd frontend && npm run build
# dist/ is generated — serve via nginx or copy to Spring Boot static resources

# Build backend JAR
cd backend && mvn clean package -DskipTests
java -jar target/community-forum-1.0.0.jar
```

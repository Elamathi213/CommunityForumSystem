package com.forum.service;

import com.forum.dto.request.*;
import com.forum.dto.response.*;
import com.forum.entity.*;
import com.forum.exception.*;
import com.forum.repository.*;
import com.forum.security.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    @Transactional
    public ApiResponse register(RegisterRequest req) {
        if (userRepository.existsByUsername(req.getUsername()))
            throw new BadRequestException("Username already taken");
        if (userRepository.existsByEmail(req.getEmail()))
            throw new BadRequestException("Email already in use");

        Role userRole = roleRepository.findByName(Role.ERole.ROLE_USER)
            .orElseThrow(() -> new RuntimeException("Role not found"));

        User user = User.builder()
            .username(req.getUsername())
            .email(req.getEmail())
            .password(passwordEncoder.encode(req.getPassword()))
            .name(req.getName())
            .roles(new HashSet<>(Set.of(userRole)))
            .build();

        userRepository.save(user);
        log.info("New user registered: {}", req.getUsername());
        return new ApiResponse(true, "User registered successfully");
    }

    public AuthResponse login(LoginRequest req) {
        try {
            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword()));

            String token = jwtUtils.generateToken(auth);
            UserDetailsImpl ud = (UserDetailsImpl) auth.getPrincipal();
            String role = ud.getAuthorities().stream()
                .map(Object::toString)
                .filter(a -> a.equals("ROLE_ADMIN"))
                .findFirst()
                .orElse("ROLE_USER");

            return new AuthResponse(token, ud.getId(), ud.getUsername(), ud.getEmail(), role);

        } catch (BadCredentialsException e) {
            throw new BadRequestException("Invalid username or password");
        } catch (LockedException e) {
            throw new BadRequestException("Account is blocked");
        } catch (DisabledException e) {
            throw new BadRequestException("Account is disabled");
        } catch (Exception e) {
            log.error("Login error: {}", e.getMessage());
            throw new BadRequestException("Login failed: " + e.getMessage());
        }
    }

    public ApiResponse forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        String resetToken = UUID.randomUUID().toString();
        log.info("=== PASSWORD RESET === User: {} | Token: {}", user.getUsername(), resetToken);
        return new ApiResponse(true, "Password reset instructions sent (check server console)");
    }
}
package com.forum.config;

import com.forum.entity.*;
import com.forum.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        // ── Roles ──────────────────────────────────────────────
        Role userRole = roleRepository.findByName(Role.ERole.ROLE_USER)
            .orElseGet(() -> {
                log.info("Creating ROLE_USER");
                return roleRepository.save(new Role(null, Role.ERole.ROLE_USER));
            });

        Role adminRole = roleRepository.findByName(Role.ERole.ROLE_ADMIN)
            .orElseGet(() -> {
                log.info("Creating ROLE_ADMIN");
                return roleRepository.save(new Role(null, Role.ERole.ROLE_ADMIN));
            });

        // ── Admin user ─────────────────────────────────────────
        if (userRepository.existsByUsername("admin")) {
            // Force password reset - existing admin password correct pannunga
            User admin = userRepository.findByUsername("admin")
                .orElseThrow(() -> new RuntimeException("Admin not found"));
            String newHash = passwordEncoder.encode("admin123");
            admin.setPassword(newHash);
            admin.setEnabled(true);
            admin.setBlocked(false);
            admin.setRoles(new HashSet<>(Arrays.asList(adminRole, userRole)));
            userRepository.save(admin);
            log.info("Admin password FORCE UPDATED — login: admin / admin123");
            log.info("New hash: {}", newHash);
        } else {
            String encodedPassword = passwordEncoder.encode("admin123");
            log.info("Encoded admin password hash: {}", encodedPassword);

            User admin = User.builder()
                .username("admin")
                .email("admin@forum.com")
                .password(encodedPassword)
                .name("Forum Administrator")
                .bio("System administrator")
                .enabled(true)
                .blocked(false)
                .roles(new HashSet<>(Arrays.asList(adminRole, userRole)))
                .build();

            userRepository.save(admin);
            log.info("Admin user created — username: admin / password: admin123");
        }

        // ── Default categories ─────────────────────────────────
        List<String[]> cats = List.of(
            new String[]{"General",    "General discussions"},
            new String[]{"Technology", "Technology discussions"},
            new String[]{"Science",    "Science discussions"},
            new String[]{"Sports",     "Sports discussions"},
            new String[]{"Gaming",     "Gaming discussions"},
            new String[]{"Music",      "Music discussions"},
            new String[]{"Art",        "Art discussions"},
            new String[]{"Politics",   "Politics discussions"},
            new String[]{"Health",     "Health discussions"},
            new String[]{"Education",  "Education discussions"}
        );

        cats.forEach(c -> {
            if (!categoryRepository.existsByName(c[0])) {
                categoryRepository.save(
                    Category.builder()
                        .name(c[0])
                        .description(c[1])
                        .build()
                );
            }
        });

        log.info("Data initialization complete.");
    }
}
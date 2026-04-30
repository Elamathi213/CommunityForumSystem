package com.forum.service;

import com.forum.entity.Category;
import com.forum.exception.*;
import com.forum.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional
    public Category createCategory(String name, String description) {
        if (categoryRepository.existsByName(name))
            throw new BadRequestException("Category already exists: " + name);
        return categoryRepository.save(
            Category.builder().name(name).description(description).build()
        );
    }

    @Transactional
    public void deleteCategory(Long id) {
        categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        categoryRepository.deleteById(id);
    }
}

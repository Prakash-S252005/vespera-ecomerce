package com.project.ecommerce.repository;

import com.project.ecommerce.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoryCategoryId(Long categoryId);

    List<Product> findByBrandBrandId(Long brandId);

    List<Product> findByProductNameContainingIgnoreCase(String keyword);
}

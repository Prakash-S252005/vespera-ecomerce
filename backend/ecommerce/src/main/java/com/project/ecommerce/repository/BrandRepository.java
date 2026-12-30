package com.project.ecommerce.repository;

import com.project.ecommerce.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    boolean existsByBrandNameIgnoreCase(String brandName);
}

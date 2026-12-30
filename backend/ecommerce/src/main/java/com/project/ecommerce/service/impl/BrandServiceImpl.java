package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.BrandRequest;
import com.project.ecommerce.dto.response.BrandResponse;
import com.project.ecommerce.entity.Brand;
import com.project.ecommerce.exception.DuplicateResourceException;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.BrandRepository;
import com.project.ecommerce.service.BrandService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BrandServiceImpl implements BrandService {
    private final BrandRepository brandRepository;

    @Override
    @Transactional
    public BrandResponse create(BrandRequest request) {
        if (brandRepository.existsByBrandNameIgnoreCase(request.getBrandName())) {
            throw new DuplicateResourceException("Brand already exists: " + request.getBrandName());
        }
        return ResponseMapper.brand(brandRepository.save(Brand.builder()
                .brandName(request.getBrandName()).logoUrl(request.getLogoUrl()).build()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BrandResponse> getAll() {
        return brandRepository.findAll().stream().map(ResponseMapper::brand).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public BrandResponse getById(Long id) {
        return ResponseMapper.brand(findBrand(id));
    }

    @Override
    @Transactional
    public BrandResponse update(Long id, BrandRequest request) {
        Brand brand = findBrand(id);
        if (!brand.getBrandName().equalsIgnoreCase(request.getBrandName())
                && brandRepository.existsByBrandNameIgnoreCase(request.getBrandName())) {
            throw new DuplicateResourceException("Brand already exists: " + request.getBrandName());
        }
        brand.setBrandName(request.getBrandName());
        brand.setLogoUrl(request.getLogoUrl());
        return ResponseMapper.brand(brandRepository.save(brand));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        brandRepository.delete(findBrand(id));
    }

    private Brand findBrand(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
    }
}

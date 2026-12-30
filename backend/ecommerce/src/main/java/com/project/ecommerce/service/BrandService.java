package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.BrandRequest;
import com.project.ecommerce.dto.response.BrandResponse;

import java.util.List;

public interface BrandService {
    BrandResponse create(BrandRequest request);
    List<BrandResponse> getAll();
    BrandResponse getById(Long id);
    BrandResponse update(Long id, BrandRequest request);
    void delete(Long id);
}

package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.ProductImageRequest;
import com.project.ecommerce.dto.request.ProductRequest;
import com.project.ecommerce.dto.request.ProductSpecificationRequest;
import com.project.ecommerce.dto.response.ProductResponse;

import java.util.List;

public interface ProductService {
    ProductResponse create(ProductRequest request);
    List<ProductResponse> getAll();
    ProductResponse getById(Long id);
    List<ProductResponse> searchByName(String keyword);
    List<ProductResponse> getByCategory(Long categoryId);
    List<ProductResponse> getByBrand(Long brandId);
    ProductResponse update(Long id, ProductRequest request);
    void delete(Long id);
    ProductResponse updateStock(Long id, Integer quantity);
    ProductResponse addImage(Long productId, ProductImageRequest request);
    void deleteImage(Long imageId);
    ProductResponse addSpecification(Long productId, ProductSpecificationRequest request);
    void deleteSpecification(Long specificationId);
}

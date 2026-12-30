package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.ProductImageRequest;
import com.project.ecommerce.dto.request.ProductRequest;
import com.project.ecommerce.dto.request.ProductSpecificationRequest;
import com.project.ecommerce.dto.response.ProductResponse;
import com.project.ecommerce.entity.*;
import com.project.ecommerce.enums.ProductStatus;
import com.project.ecommerce.exception.BadRequestException;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.*;
import com.project.ecommerce.service.ProductService;
import com.project.ecommerce.util.PriceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductImageRepository imageRepository;
    private final ProductSpecificationRepository specificationRepository;
    private final PriceCalculator priceCalculator;

    @Override
    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        applyRequest(product, request);
        if (request.getImages() != null) {
            request.getImages().forEach(image -> product.getImages().add(toImage(image, product)));
        }
        if (request.getSpecifications() != null) {
            request.getSpecifications().forEach(spec -> product.getSpecifications().add(toSpecification(spec, product)));
        }
        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getAll() {
        return productRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getById(Long id) {
        return toResponse(findProduct(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> searchByName(String keyword) {
        return productRepository.findByProductNameContainingIgnoreCase(keyword).stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getByCategory(Long categoryId) {
        return productRepository.findByCategoryCategoryId(categoryId).stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getByBrand(Long brandId) {
        return productRepository.findByBrandBrandId(brandId).stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findProduct(id);
        applyRequest(product, request);
        if (request.getImages() != null) {
            product.getImages().clear();
            request.getImages().forEach(image -> product.getImages().add(toImage(image, product)));
        }
        if (request.getSpecifications() != null) {
            product.getSpecifications().clear();
            request.getSpecifications().forEach(spec -> product.getSpecifications().add(toSpecification(spec, product)));
        }
        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        productRepository.delete(findProduct(id));
    }

    @Override
    @Transactional
    public ProductResponse updateStock(Long id, Integer quantity) {
        if (quantity == null || quantity < 0) {
            throw new BadRequestException("Stock quantity cannot be negative");
        }
        Product product = findProduct(id);
        product.setQuantity(quantity);
        product.setProductStatus(quantity > 0 ? ProductStatus.IN_STOCK : ProductStatus.OUT_OF_STOCK);
        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductResponse addImage(Long productId, ProductImageRequest request) {
        Product product = findProduct(productId);
        product.getImages().add(toImage(request, product));
        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public void deleteImage(Long imageId) {
        ProductImage image = imageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Product image not found with id: " + imageId));
        Product product = image.getProduct();
        if (product != null) {
            product.getImages().remove(image);
            productRepository.save(product);
        } else {
            imageRepository.delete(image);
        }
    }

    @Override
    @Transactional
    public ProductResponse addSpecification(Long productId, ProductSpecificationRequest request) {
        Product product = findProduct(productId);
        product.getSpecifications().add(toSpecification(request, product));
        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public void deleteSpecification(Long specificationId) {
        ProductSpecification specification = specificationRepository.findById(specificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Product specification not found with id: " + specificationId));
        Product product = specification.getProduct();
        if (product != null) {
            product.getSpecifications().remove(specification);
            productRepository.save(product);
        } else {
            specificationRepository.delete(specification);
        }
    }

    private void applyRequest(Product product, ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + request.getBrandId()));
        product.setProductName(request.getProductName());
        product.setDescription(request.getDescription());
        product.setBasePrice(request.getBasePrice());
        product.setDiscountPercentage(request.getDiscountPercentage());
        product.setQuantity(request.getQuantity());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);
        product.setBrand(brand);
        product.setProductStatus(request.getQuantity() > 0 ? ProductStatus.IN_STOCK : ProductStatus.OUT_OF_STOCK);
    }

    private ProductImage toImage(ProductImageRequest request, Product product) {
        return ProductImage.builder().imageUrl(request.getImageUrl())
                .displayOrder(request.getDisplayOrder() == null ? 0 : request.getDisplayOrder())
                .product(product).build();
    }

    private ProductSpecification toSpecification(ProductSpecificationRequest request, Product product) {
        return ProductSpecification.builder().specificationName(request.getSpecificationName())
                .specificationValue(request.getSpecificationValue()).product(product).build();
    }

    private ProductResponse toResponse(Product product) {
        return ResponseMapper.product(product, priceCalculator);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }
}

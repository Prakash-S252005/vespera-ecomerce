package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.ReviewRequest;
import com.project.ecommerce.dto.response.ReviewResponse;

import java.util.List;

public interface ReviewService {
    ReviewResponse addReview(ReviewRequest request);
    List<ReviewResponse> getByProductId(Long productId);
    List<ReviewResponse> getByUserId(Long userId);
    ReviewResponse update(Long id, ReviewRequest request);
    void delete(Long id);
}

package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.ReviewRequest;
import com.project.ecommerce.dto.response.ReviewResponse;
import com.project.ecommerce.entity.OrderItem;
import com.project.ecommerce.entity.Product;
import com.project.ecommerce.entity.Review;
import com.project.ecommerce.entity.User;
import com.project.ecommerce.exception.BadRequestException;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.OrderItemRepository;
import com.project.ecommerce.repository.ProductRepository;
import com.project.ecommerce.repository.ReviewRepository;
import com.project.ecommerce.repository.UserRepository;
import com.project.ecommerce.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;

    @Override
    @Transactional
    public ReviewResponse addReview(ReviewRequest request) {
        validateRating(request.getRating());
        Review review = new Review();
        applyRequest(review, request);
        return ResponseMapper.review(reviewRepository.save(review));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getByProductId(Long productId) {
        return reviewRepository.findByProductProductId(productId).stream().map(ResponseMapper::review).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getByUserId(Long userId) {
        return reviewRepository.findByUserUserId(userId).stream().map(ResponseMapper::review).toList();
    }

    @Override
    @Transactional
    public ReviewResponse update(Long id, ReviewRequest request) {
        validateRating(request.getRating());
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        applyRequest(review, request);
        return ResponseMapper.review(reviewRepository.save(review));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        reviewRepository.delete(review);
    }

    private void applyRequest(Review review, ReviewRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));
        OrderItem orderItem = request.getOrderItemId() == null ? null : orderItemRepository.findById(request.getOrderItemId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order item not found with id: " + request.getOrderItemId()));
        review.setUser(user);
        review.setProduct(product);
        review.setOrderItem(orderItem);
        review.setRating(request.getRating());
        review.setComment(request.getComment());
    }

    private void validateRating(Integer rating) {
        if (rating == null || rating < 1 || rating > 5) {
            throw new BadRequestException("Rating must be between 1 and 5");
        }
    }
}

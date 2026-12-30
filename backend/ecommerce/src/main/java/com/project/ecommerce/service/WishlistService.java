package com.project.ecommerce.service;

import com.project.ecommerce.dto.response.CartResponse;
import com.project.ecommerce.dto.response.WishlistResponse;

public interface WishlistService {
    WishlistResponse getWishlistByUserId(Long userId);
    WishlistResponse addItem(Long userId, Long productId);
    WishlistResponse removeItem(Long wishlistItemId);
    CartResponse moveToCart(Long userId, Long productId);
}

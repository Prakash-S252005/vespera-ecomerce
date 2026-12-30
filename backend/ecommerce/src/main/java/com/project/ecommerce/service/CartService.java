package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.CartItemRequest;
import com.project.ecommerce.dto.response.CartResponse;

public interface CartService {
    CartResponse getCartByUserId(Long userId);
    CartResponse addItem(Long userId, CartItemRequest request);
    CartResponse updateItemQuantity(Long cartItemId, Integer quantity);
    CartResponse removeItem(Long cartItemId);
    void clearCart(Long userId);
}

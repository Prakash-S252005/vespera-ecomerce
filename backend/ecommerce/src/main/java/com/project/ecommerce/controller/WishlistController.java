package com.project.ecommerce.controller;

import com.project.ecommerce.dto.response.CartResponse;
import com.project.ecommerce.dto.response.WishlistResponse;
import com.project.ecommerce.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {
    private final WishlistService wishlistService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<WishlistResponse> getWishlist(@PathVariable Long userId) {
        return ResponseEntity.ok(wishlistService.getWishlistByUserId(userId));
    }

    @PostMapping("/user/{userId}/items/{productId}")
    public ResponseEntity<WishlistResponse> addItem(@PathVariable Long userId, @PathVariable Long productId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(wishlistService.addItem(userId, productId));
    }

    @DeleteMapping("/items/{wishlistItemId}")
    public ResponseEntity<WishlistResponse> removeItem(@PathVariable Long wishlistItemId) {
        return ResponseEntity.ok(wishlistService.removeItem(wishlistItemId));
    }

    @PostMapping("/user/{userId}/items/{productId}/move-to-cart")
    public ResponseEntity<CartResponse> moveToCart(@PathVariable Long userId, @PathVariable Long productId) {
        return ResponseEntity.ok(wishlistService.moveToCart(userId, productId));
    }
}

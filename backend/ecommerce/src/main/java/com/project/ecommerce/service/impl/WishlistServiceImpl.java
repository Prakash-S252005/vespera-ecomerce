package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.CartItemRequest;
import com.project.ecommerce.dto.response.CartResponse;
import com.project.ecommerce.dto.response.WishlistResponse;
import com.project.ecommerce.entity.Product;
import com.project.ecommerce.entity.User;
import com.project.ecommerce.entity.Wishlist;
import com.project.ecommerce.entity.WishlistItem;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.ProductRepository;
import com.project.ecommerce.repository.UserRepository;
import com.project.ecommerce.repository.WishlistItemRepository;
import com.project.ecommerce.repository.WishlistRepository;
import com.project.ecommerce.service.CartService;
import com.project.ecommerce.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WishlistServiceImpl implements WishlistService {
    private final WishlistRepository wishlistRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartService cartService;

    @Override
    @Transactional
    public WishlistResponse getWishlistByUserId(Long userId) {
        return ResponseMapper.wishlist(findWishlist(userId));
    }

    @Override
    @Transactional
    public WishlistResponse addItem(Long userId, Long productId) {
        Wishlist wishlist = findWishlist(userId);
        if (wishlistItemRepository.findByWishlistWishlistIdAndProductProductId(wishlist.getWishlistId(), productId)
                .isPresent()) {
            return ResponseMapper.wishlist(wishlist);
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
        wishlist.getItems().add(WishlistItem.builder().wishlist(wishlist).product(product).build());
        return ResponseMapper.wishlist(wishlistRepository.save(wishlist));
    }

    @Override
    @Transactional
    public WishlistResponse removeItem(Long wishlistItemId) {
        WishlistItem item = wishlistItemRepository.findById(wishlistItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found with id: " + wishlistItemId));
        Wishlist wishlist = item.getWishlist();
        wishlist.getItems().remove(item);
        return ResponseMapper.wishlist(wishlistRepository.save(wishlist));
    }

    @Override
    @Transactional
    public CartResponse moveToCart(Long userId, Long productId) {
        Wishlist wishlist = findWishlist(userId);
        WishlistItem item = wishlistItemRepository.findByWishlistWishlistIdAndProductProductId(
                        wishlist.getWishlistId(), productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product is not in this wishlist"));
        CartResponse cart = cartService.addItem(userId, CartItemRequest.builder().productId(productId).quantity(1).build());
        wishlist.getItems().remove(item);
        wishlistRepository.save(wishlist);
        return cart;
    }

    private Wishlist findWishlist(Long userId) {
        return wishlistRepository.findByUserUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
            return wishlistRepository.save(Wishlist.builder().user(user).build());
        });
    }
}

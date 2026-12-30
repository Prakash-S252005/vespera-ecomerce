package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.CartItemRequest;
import com.project.ecommerce.dto.response.CartResponse;
import com.project.ecommerce.entity.Cart;
import com.project.ecommerce.entity.CartItem;
import com.project.ecommerce.entity.Product;
import com.project.ecommerce.entity.User;
import com.project.ecommerce.enums.ProductStatus;
import com.project.ecommerce.exception.BadRequestException;
import com.project.ecommerce.exception.InsufficientStockException;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.CartItemRepository;
import com.project.ecommerce.repository.CartRepository;
import com.project.ecommerce.repository.ProductRepository;
import com.project.ecommerce.repository.UserRepository;
import com.project.ecommerce.service.CartService;
import com.project.ecommerce.util.PriceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PriceCalculator priceCalculator;

    @Override
    @Transactional
    public CartResponse getCartByUserId(Long userId) {
        return ResponseMapper.cart(findCartForUser(userId));
    }

    @Override
    @Transactional
    public CartResponse addItem(Long userId, CartItemRequest request) {
        Cart cart = findCartForUser(userId);
        Product product = findProduct(request.getProductId());
        CartItem item = cartItemRepository.findByCartCartIdAndProductProductId(cart.getCartId(), product.getProductId())
                .orElse(null);
        int resultingQuantity = request.getQuantity() + (item == null ? 0 : item.getQuantity());
        ensureStock(product, resultingQuantity);
        if (item == null) {
            item = CartItem.builder().cart(cart).product(product).quantity(request.getQuantity())
                    .unitPrice(priceCalculator.calculateDiscountedUnitPrice(
                            product.getBasePrice(), product.getDiscountPercentage())).build();
            cart.getItems().add(item);
        } else {
            item.setQuantity(resultingQuantity);
        }
        return ResponseMapper.cart(cartRepository.save(cart));
    }

    @Override
    @Transactional
    public CartResponse updateItemQuantity(Long cartItemId, Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new BadRequestException("Cart item quantity must be at least one");
        }
        CartItem item = findCartItem(cartItemId);
        ensureStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        Cart cart = item.getCart();
        cartRepository.save(cart);
        return ResponseMapper.cart(cart);
    }

    @Override
    @Transactional
    public CartResponse removeItem(Long cartItemId) {
        CartItem item = findCartItem(cartItemId);
        Cart cart = item.getCart();
        cart.getItems().remove(item);
        cartRepository.save(cart);
        return ResponseMapper.cart(cart);
    }

    @Override
    @Transactional
    public void clearCart(Long userId) {
        Cart cart = findCartForUser(userId);
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    private Cart findCartForUser(Long userId) {
        return cartRepository.findByUserUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
            return cartRepository.save(Cart.builder().user(user).build());
        });
    }

    private CartItem findCartItem(Long id) {
        return cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found with id: " + id));
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    private void ensureStock(Product product, int requestedQuantity) {
        if (product.getProductStatus() == ProductStatus.OUT_OF_STOCK
                || requestedQuantity > product.getQuantity()) {
            throw new InsufficientStockException("Insufficient stock for product: " + product.getProductName());
        }
    }
}

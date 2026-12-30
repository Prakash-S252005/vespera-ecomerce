package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.LoginRequest;
import com.project.ecommerce.dto.request.RegisterRequest;
import com.project.ecommerce.dto.response.UserResponse;
import com.project.ecommerce.entity.Cart;
import com.project.ecommerce.entity.User;
import com.project.ecommerce.entity.Wishlist;
import com.project.ecommerce.exception.BadRequestException;
import com.project.ecommerce.exception.DuplicateResourceException;
import com.project.ecommerce.repository.CartRepository;
import com.project.ecommerce.repository.UserRepository;
import com.project.ecommerce.repository.WishlistRepository;
import com.project.ecommerce.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("An account with this email already exists");
        }
        User user = User.builder().fullName(request.getFullName()).email(request.getEmail())
                .password(request.getPassword()).phoneNumber(request.getPhoneNumber()).role(request.getRole()).build();
        user = userRepository.save(user);
        cartRepository.save(Cart.builder().user(user).build());
        wishlistRepository.save(Wishlist.builder().user(user).build());
        return ResponseMapper.user(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));
        if (!user.getPassword().equals(request.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }
        return ResponseMapper.user(user);
    }
}

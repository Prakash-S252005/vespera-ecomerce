package com.project.ecommerce.service;

import com.project.ecommerce.dto.response.UserResponse;
import com.project.ecommerce.dto.request.RegisterRequest;

import java.util.List;

public interface UserService {
    UserResponse getById(Long id);
    UserResponse getByEmail(String email);
    List<UserResponse> getAll();
    UserResponse update(Long id, RegisterRequest request);
    void delete(Long id);
}

package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.AddressRequest;
import com.project.ecommerce.dto.response.AddressResponse;

import java.util.List;

public interface AddressService {
    AddressResponse addForUser(Long userId, AddressRequest request);
    List<AddressResponse> getByUserId(Long userId);
    AddressResponse getById(Long id);
    AddressResponse update(Long id, AddressRequest request);
    void delete(Long id);
}

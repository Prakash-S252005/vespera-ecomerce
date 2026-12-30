package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.PlaceOrderRequest;
import com.project.ecommerce.dto.response.OrderResponse;

import java.util.List;

public interface OrderService {
    OrderResponse placeOrder(PlaceOrderRequest request);
    OrderResponse getById(Long id);
    OrderResponse getByOrderNumber(String orderNumber);
    List<OrderResponse> getByUserId(Long userId);
    List<OrderResponse> getAll();
    OrderResponse cancelOrder(Long id);
}

package com.project.ecommerce.service;

import com.project.ecommerce.dto.request.CouponRequest;
import com.project.ecommerce.dto.response.CouponResponse;

import java.math.BigDecimal;
import java.util.List;

public interface CouponService {
    CouponResponse create(CouponRequest request);
    List<CouponResponse> getAll();
    CouponResponse getByCode(String code);
    CouponResponse validateCoupon(String code, BigDecimal orderAmount);
    void delete(Long id);
}

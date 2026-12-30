package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.CouponRequest;
import com.project.ecommerce.dto.response.CouponResponse;
import com.project.ecommerce.entity.Coupon;
import com.project.ecommerce.exception.DuplicateResourceException;
import com.project.ecommerce.exception.InvalidCouponException;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.CouponRepository;
import com.project.ecommerce.service.CouponService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CouponServiceImpl implements CouponService {
    private final CouponRepository couponRepository;

    @Override
    @Transactional
    public CouponResponse create(CouponRequest request) {
        if (couponRepository.findByCouponCodeIgnoreCase(request.getCouponCode()).isPresent()) {
            throw new DuplicateResourceException("Coupon already exists: " + request.getCouponCode());
        }
        Coupon coupon = Coupon.builder().couponCode(request.getCouponCode()).discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue()).minimumOrderAmount(request.getMinimumOrderAmount())
                .maximumDiscount(request.getMaximumDiscount()).build();
        return ResponseMapper.coupon(couponRepository.save(coupon));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CouponResponse> getAll() {
        return couponRepository.findAll().stream().map(ResponseMapper::coupon).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CouponResponse getByCode(String code) {
        return ResponseMapper.coupon(findCoupon(code));
    }

    @Override
    @Transactional(readOnly = true)
    public CouponResponse validateCoupon(String code, BigDecimal orderAmount) {
        Coupon coupon = findCoupon(code);
        if (orderAmount == null || orderAmount.signum() < 0
                || (coupon.getMinimumOrderAmount() != null
                && orderAmount.compareTo(coupon.getMinimumOrderAmount()) < 0)) {
            throw new InvalidCouponException("Coupon is not valid for this order amount");
        }
        return ResponseMapper.coupon(coupon);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));
        couponRepository.delete(coupon);
    }

    private Coupon findCoupon(String code) {
        return couponRepository.findByCouponCodeIgnoreCase(code)
                .orElseThrow(() -> new InvalidCouponException("Invalid coupon code: " + code));
    }
}

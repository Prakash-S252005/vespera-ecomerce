package com.project.ecommerce.util;

import com.project.ecommerce.entity.Coupon;
import com.project.ecommerce.enums.DiscountType;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class PriceCalculator {

    public BigDecimal calculateDiscountedUnitPrice(BigDecimal basePrice, BigDecimal discountPercentage) {
        if (discountPercentage == null) {
            discountPercentage = BigDecimal.ZERO;
        }
        BigDecimal discount = basePrice.multiply(discountPercentage)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return basePrice.subtract(discount).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal calculateItemSubtotal(BigDecimal unitPrice, Integer quantity) {
        return unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal calculateCouponDiscount(Coupon coupon, BigDecimal orderAmount) {
        if (coupon.getMinimumOrderAmount() != null
                && orderAmount.compareTo(coupon.getMinimumOrderAmount()) < 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal discount;
        if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {
            discount = orderAmount.multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (coupon.getMaximumDiscount() != null
                    && discount.compareTo(coupon.getMaximumDiscount()) > 0) {
                discount = coupon.getMaximumDiscount();
            }
        } else {
            discount = coupon.getDiscountValue();
        }

        return discount.min(orderAmount).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }
}

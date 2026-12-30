package com.project.ecommerce.dto.request;

import com.project.ecommerce.enums.DiscountType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponRequest {
    @NotBlank private String couponCode;
    @NotNull private DiscountType discountType;
    @NotNull @DecimalMin("0.0") private BigDecimal discountValue;
    @DecimalMin("0.0") private BigDecimal minimumOrderAmount;
    @DecimalMin("0.0") private BigDecimal maximumDiscount;
}

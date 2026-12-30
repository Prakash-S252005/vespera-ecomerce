package com.project.ecommerce.dto.response;

import com.project.ecommerce.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {
    private Long orderId;
    private String orderNumber;
    private LocalDateTime orderDate;
    private BigDecimal subTotal;
    private BigDecimal discountAmount;
    private BigDecimal deliveryCharge;
    private BigDecimal finalAmount;
    private OrderStatus orderStatus;
    private String shippingAddress;
    private Long userId;
    private String couponCode;
    private List<OrderItemResponse> items;
}

package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.response.*;
import com.project.ecommerce.entity.*;
import com.project.ecommerce.util.PriceCalculator;

import java.math.BigDecimal;
import java.util.List;

final class ResponseMapper {
    private ResponseMapper() {}

    static UserResponse user(User value) {
        return UserResponse.builder()
                .userId(value.getUserId()).fullName(value.getFullName()).email(value.getEmail())
                .phoneNumber(value.getPhoneNumber()).role(value.getRole()).build();
    }

    static AddressResponse address(Address value) {
        return AddressResponse.builder()
                .addressId(value.getAddressId()).userId(value.getUser().getUserId())
                .fullName(value.getFullName()).phoneNumber(value.getPhoneNumber())
                .houseNumber(value.getHouseNumber()).street(value.getStreet()).city(value.getCity())
                .state(value.getState()).pincode(value.getPincode()).build();
    }

    static CategoryResponse category(Category value) {
        return CategoryResponse.builder().categoryId(value.getCategoryId()).categoryName(value.getCategoryName())
                .description(value.getDescription()).imageUrl(value.getImageUrl()).build();
    }

    static BrandResponse brand(Brand value) {
        return BrandResponse.builder().brandId(value.getBrandId()).brandName(value.getBrandName())
                .logoUrl(value.getLogoUrl()).build();
    }

    static ProductResponse product(Product value, PriceCalculator prices) {
        BigDecimal discount = value.getDiscountPercentage() == null ? BigDecimal.ZERO : value.getDiscountPercentage();
        return ProductResponse.builder()
                .productId(value.getProductId()).productName(value.getProductName()).description(value.getDescription())
                .basePrice(value.getBasePrice()).discountPercentage(discount)
                .finalPrice(prices.calculateDiscountedUnitPrice(value.getBasePrice(), discount))
                .quantity(value.getQuantity()).imageUrl(value.getImageUrl()).productStatus(value.getProductStatus())
                .categoryId(value.getCategory() == null ? null : value.getCategory().getCategoryId())
                .categoryName(value.getCategory() == null ? null : value.getCategory().getCategoryName())
                .brandId(value.getBrand() == null ? null : value.getBrand().getBrandId())
                .brandName(value.getBrand() == null ? null : value.getBrand().getBrandName())
                .images(value.getImages().stream().map(ResponseMapper::productImage).toList())
                .specifications(value.getSpecifications().stream().map(ResponseMapper::productSpecification).toList())
                .build();
    }

    static ProductImageResponse productImage(ProductImage value) {
        return ProductImageResponse.builder().imageId(value.getImageId()).imageUrl(value.getImageUrl())
                .displayOrder(value.getDisplayOrder()).build();
    }

    static ProductSpecificationResponse productSpecification(ProductSpecification value) {
        return ProductSpecificationResponse.builder().specificationId(value.getSpecificationId())
                .specificationName(value.getSpecificationName()).specificationValue(value.getSpecificationValue()).build();
    }

    static CartResponse cart(Cart value) {
        List<CartItemResponse> items = value.getItems().stream().map(item -> CartItemResponse.builder()
                .cartItemId(item.getCartItemId()).productId(item.getProduct().getProductId())
                .productName(item.getProduct().getProductName()).imageUrl(item.getProduct().getImageUrl())
                .quantity(item.getQuantity()).unitPrice(item.getUnitPrice())
                .subTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))).build()).toList();
        BigDecimal total = items.stream().map(CartItemResponse::getSubTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        int totalItems = items.stream().mapToInt(CartItemResponse::getQuantity).sum();
        return CartResponse.builder().cartId(value.getCartId()).userId(value.getUser().getUserId())
                .items(items).totalAmount(total).totalItems(totalItems).build();
    }

    static WishlistResponse wishlist(Wishlist value) {
        List<WishlistItemResponse> items = value.getItems().stream().map(item -> WishlistItemResponse.builder()
                .wishlistItemId(item.getWishlistItemId()).productId(item.getProduct().getProductId())
                .productName(item.getProduct().getProductName()).imageUrl(item.getProduct().getImageUrl())
                .basePrice(item.getProduct().getBasePrice()).build()).toList();
        return WishlistResponse.builder().wishlistId(value.getWishlistId()).userId(value.getUser().getUserId())
                .items(items).build();
    }

    static CouponResponse coupon(Coupon value) {
        return CouponResponse.builder().couponId(value.getCouponId()).couponCode(value.getCouponCode())
                .discountType(value.getDiscountType()).discountValue(value.getDiscountValue())
                .minimumOrderAmount(value.getMinimumOrderAmount()).maximumDiscount(value.getMaximumDiscount()).build();
    }

    static OrderResponse order(Order value) {
        List<OrderItemResponse> items = value.getItems().stream().map(item -> OrderItemResponse.builder()
                .orderItemId(item.getOrderItemId()).productId(item.getProduct().getProductId())
                .productName(item.getProductName()).productDetails(item.getProductDetails())
                .quantity(item.getQuantity()).unitPrice(item.getUnitPrice()).subTotal(item.getSubTotal()).build()).toList();
        return OrderResponse.builder().orderId(value.getOrderId()).orderNumber(value.getOrderNumber())
                .orderDate(value.getOrderDate()).subTotal(value.getSubTotal()).discountAmount(value.getDiscountAmount())
                .deliveryCharge(value.getDeliveryCharge()).finalAmount(value.getFinalAmount())
                .orderStatus(value.getOrderStatus()).shippingAddress(value.getShippingAddress())
                .userId(value.getUser().getUserId())
                .couponCode(value.getCoupon() == null ? null : value.getCoupon().getCouponCode())
                .items(items).build();
    }

    static ReviewResponse review(Review value) {
        return ReviewResponse.builder().reviewId(value.getReviewId()).userId(value.getUser().getUserId())
                .userName(value.getUser().getFullName()).productId(value.getProduct().getProductId())
                .productName(value.getProduct().getProductName())
                .orderItemId(value.getOrderItem() == null ? null : value.getOrderItem().getOrderItemId())
                .rating(value.getRating()).comment(value.getComment()).build();
    }
}

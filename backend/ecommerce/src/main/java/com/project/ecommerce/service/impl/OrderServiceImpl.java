package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.PlaceOrderRequest;
import com.project.ecommerce.dto.response.OrderResponse;
import com.project.ecommerce.entity.*;
import com.project.ecommerce.enums.OrderStatus;
import com.project.ecommerce.enums.ProductStatus;
import com.project.ecommerce.exception.BadRequestException;
import com.project.ecommerce.exception.InsufficientStockException;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.*;
import com.project.ecommerce.service.OrderService;
import com.project.ecommerce.util.OrderNumberGenerator;
import com.project.ecommerce.util.PriceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final CouponRepository couponRepository;
    private final ProductRepository productRepository;
    private final OrderNumberGenerator orderNumberGenerator;
    private final PriceCalculator priceCalculator;

    @Override
    @Transactional
    public OrderResponse placeOrder(PlaceOrderRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));
        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found with id: " + request.getAddressId()));
        if (!address.getUser().getUserId().equals(user.getUserId())) {
            throw new BadRequestException("Shipping address does not belong to this user");
        }
        Cart cart = cartRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new BadRequestException("Cart is empty"));
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            if (product.getProductStatus() == ProductStatus.OUT_OF_STOCK
                    || product.getQuantity() < cartItem.getQuantity()) {
                throw new InsufficientStockException("Insufficient stock for product: " + product.getProductName());
            }
            subtotal = subtotal.add(priceCalculator.calculateItemSubtotal(
                    cartItem.getUnitPrice(), cartItem.getQuantity()));
        }

        Coupon coupon = null;
        BigDecimal discountAmount = BigDecimal.ZERO;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            coupon = couponRepository.findByCouponCodeIgnoreCase(request.getCouponCode())
                    .orElseThrow(() -> new com.project.ecommerce.exception.InvalidCouponException(
                            "Invalid coupon code: " + request.getCouponCode()));
            if (coupon.getMinimumOrderAmount() != null
                    && subtotal.compareTo(coupon.getMinimumOrderAmount()) < 0) {
                throw new com.project.ecommerce.exception.InvalidCouponException(
                        "Order does not meet the coupon minimum amount");
            }
            discountAmount = priceCalculator.calculateCouponDiscount(coupon, subtotal);
        }

        String shippingAddress = String.join(", ", address.getFullName(), address.getHouseNumber(),
                address.getStreet(), address.getCity(), address.getState(), address.getPincode(),
                address.getPhoneNumber());
        BigDecimal deliveryCharge = BigDecimal.ZERO.setScale(2);
        Order order = Order.builder().orderNumber(orderNumberGenerator.generate()).orderDate(LocalDateTime.now())
                .subTotal(subtotal).discountAmount(discountAmount).deliveryCharge(deliveryCharge)
                .finalAmount(subtotal.subtract(discountAmount).add(deliveryCharge))
                .orderStatus(OrderStatus.PLACED).shippingAddress(shippingAddress).user(user).coupon(coupon).build();

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            OrderItem orderItem = OrderItem.builder().order(order).product(product)
                    .quantity(cartItem.getQuantity()).unitPrice(cartItem.getUnitPrice())
                    .subTotal(priceCalculator.calculateItemSubtotal(cartItem.getUnitPrice(), cartItem.getQuantity()))
                    .productName(product.getProductName()).productDetails(product.getDescription()).build();
            order.getItems().add(orderItem);
            product.setQuantity(product.getQuantity() - cartItem.getQuantity());
            product.setProductStatus(product.getQuantity() > 0 ? ProductStatus.IN_STOCK : ProductStatus.OUT_OF_STOCK);
        }
        order = orderRepository.save(order);
        cart.getItems().clear();
        cartRepository.save(cart);
        return ResponseMapper.order(order);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getById(Long id) {
        return ResponseMapper.order(findOrder(id));
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        return ResponseMapper.order(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getByUserId(Long userId) {
        return orderRepository.findByUserUserIdOrderByOrderDateDesc(userId).stream()
                .map(ResponseMapper::order).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getAll() {
        return orderRepository.findAll().stream().map(ResponseMapper::order).toList();
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order order = findOrder(id);
        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled");
        }
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setQuantity(product.getQuantity() + item.getQuantity());
            product.setProductStatus(ProductStatus.IN_STOCK);
        }
        order.setOrderStatus(OrderStatus.CANCELLED);
        return ResponseMapper.order(orderRepository.save(order));
    }

    private Order findOrder(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }
}

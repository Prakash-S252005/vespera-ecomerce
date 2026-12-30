package com.project.ecommerce.dto.response;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishlistItemResponse {
    private Long wishlistItemId;
    private Long productId;
    private String productName;
    private String imageUrl;
    private BigDecimal basePrice;
}

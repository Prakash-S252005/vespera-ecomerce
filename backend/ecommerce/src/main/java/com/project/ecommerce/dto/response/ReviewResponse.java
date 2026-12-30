package com.project.ecommerce.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewResponse {
    private Long reviewId;
    private Long userId;
    private String userName;
    private Long productId;
    private String productName;
    private Long orderItemId;
    private Integer rating;
    private String comment;
}

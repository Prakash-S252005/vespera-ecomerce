package com.project.ecommerce.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductRequest {
    @NotBlank private String productName;
    private String description;
    @NotNull @DecimalMin("0.0") private BigDecimal basePrice;
    @NotNull @DecimalMin("0.0") @DecimalMax("100.0") private BigDecimal discountPercentage;
    @NotNull @Min(0) private Integer quantity;
    private String imageUrl;
    @NotNull private Long categoryId;
    @NotNull private Long brandId;
    @Valid private List<ProductImageRequest> images;
    @Valid private List<ProductSpecificationRequest> specifications;
}

package com.edu.csu.web.pet_shop_backend.entity.dto;

import java.util.Map;
import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductSkuUpdateDTO {
    @NotNull(message = "商品SKU ID不能为空")
    private Long id;

    private Map<String, Object> attributeValues;

    private String status;

    private String imageUrl;

    private BigDecimal price;

    private Integer stock;
}

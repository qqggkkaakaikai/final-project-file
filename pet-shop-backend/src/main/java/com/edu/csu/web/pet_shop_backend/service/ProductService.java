package com.edu.csu.web.pet_shop_backend.service;

import com.edu.csu.web.pet_shop_backend.entity.dto.ProductListDTO;
import com.edu.csu.web.pet_shop_backend.entity.dto.ProductSkuCreateDTO;
import com.edu.csu.web.pet_shop_backend.entity.dto.ProductSpuCreateDTO;
import com.edu.csu.web.pet_shop_backend.entity.dto.ProductSkuUpdateDTO;
import com.edu.csu.web.pet_shop_backend.entity.dto.ProductSpuUpdateDTO;
import com.edu.csu.web.pet_shop_backend.entity.vo.ProductDetailVO;
import com.edu.csu.web.pet_shop_backend.entity.vo.ProductListVO;

import java.util.List;

public interface ProductService {

	ProductListVO listProducts(ProductListDTO productListDTO, Long userId);

	ProductDetailVO getProductDetail(Long productId, Long userId);

	Long createProduct(ProductSpuCreateDTO createDTO, Long userId);

	void createProductSkus(List<ProductSkuCreateDTO> createDTOList, Long userId);

	void updateProduct(ProductSpuUpdateDTO updateDTO, Long userId);

	void updateProductSkus(List<ProductSkuUpdateDTO> updateDTOList, Long userId);

	void deleteProductSpus(List<Long> spuIds, Long userId);

	void deleteProductSkus(List<Long> skuIds, Long userId);

	List<String> getUsingTags(Long userId);
}

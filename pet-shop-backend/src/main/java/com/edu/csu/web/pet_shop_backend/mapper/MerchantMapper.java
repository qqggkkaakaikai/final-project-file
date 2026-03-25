package com.edu.csu.web.pet_shop_backend.mapper;

import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.edu.csu.web.pet_shop_backend.entity.model.Merchant;

public interface MerchantMapper extends BaseMapper<Merchant>    {

    @Select("""
        SELECT id
        FROM merchant_tb
        WHERE user_id = #{userId}
          AND status = 'active'
        ORDER BY id DESC
        LIMIT 1
        """)
    Long selectMerchantIdByUserId(@Param("userId") Long userId);
}

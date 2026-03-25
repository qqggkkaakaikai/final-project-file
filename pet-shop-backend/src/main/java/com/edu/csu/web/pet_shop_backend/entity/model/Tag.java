package com.edu.csu.web.pet_shop_backend.entity.model;

import java.time.LocalDateTime;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@TableName(value = "`tag_tb`", autoResultMap = true)
public class Tag {

	@TableId(value = "id", type = IdType.AUTO)
	private Long id;

	private String name;

	private LocalDateTime createTime;

	private LocalDateTime updateTime;
}

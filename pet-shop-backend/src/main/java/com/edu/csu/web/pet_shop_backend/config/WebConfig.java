package com.edu.csu.web.pet_shop_backend.config;

import com.edu.csu.web.pet_shop_backend.config.method_argument_resolver.JWTUserContextMethodArgumentResolver;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import java.util.List;

/**
 * Spring MVC 相关能力的配置类
 */
@Configuration
public class WebConfig implements WebMvcConfigurer{
    @Autowired
    private JWTUserContextMethodArgumentResolver jwtUserContextMethodArgumentResolver;

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        // 将 JWTUserContextMethodArgumentResolver 添加到 Spring MVC 的参数解析器列表中
        resolvers.add(jwtUserContextMethodArgumentResolver);
    }
}

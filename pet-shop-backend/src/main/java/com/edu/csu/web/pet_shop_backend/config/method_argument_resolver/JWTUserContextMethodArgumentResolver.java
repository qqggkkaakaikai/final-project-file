package com.edu.csu.web.pet_shop_backend.config.method_argument_resolver;

import com.edu.csu.web.pet_shop_backend.common.JWTContextHolder;
import com.edu.csu.web.pet_shop_backend.common.annotation.InjectJWTUserContext;
import com.edu.csu.web.pet_shop_backend.entity.pojo.JWTUserContext;
import com.edu.csu.web.pet_shop_backend.enums.UserRoleEnum;

import org.springframework.boot.security.autoconfigure.SecurityProperties.User;
import org.springframework.core.MethodParameter;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

@Component
public class JWTUserContextMethodArgumentResolver implements HandlerMethodArgumentResolver {
    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        // 判断参数是否有 @InjectJWTUserContext 注解，并且类型是 JWTUserContext
        return parameter.hasParameterAnnotation(InjectJWTUserContext.class) &&
               JWTUserContext.class.isAssignableFrom(parameter.getParameterType());
    }

    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mavContainer,
                                  NativeWebRequest webRequest, WebDataBinderFactory binderFactory) throws Exception {
        // 从 JWTContextHolder 中获取当前线程的 JWTUserContext 对象
        // return JWTContextHolder.getContext();
        // 暂时使用模拟数据，后续集成JWT后替换为上面注释的代码
        return new JWTUserContext(
            1L,
            UserRoleEnum.MERCHANT_USER,
            "test_user_1"
        );
    }
}

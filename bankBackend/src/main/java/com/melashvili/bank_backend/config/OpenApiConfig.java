package com.melashvili.bank_backend.config;

import com.melashvili.bank_backend.security.AuthCookies;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String COOKIE_AUTH = "cookieAuth";

    @Bean
    public OpenAPI financeManagerOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Finance Manager API")
                        .version("1.0")
                        .description("Track monthly finances and get an AI-estimated discretionary budget."))
                .components(new Components().addSecuritySchemes(COOKIE_AUTH, new SecurityScheme()
                        .type(SecurityScheme.Type.APIKEY)
                        .in(SecurityScheme.In.COOKIE)
                        .name(AuthCookies.NAME)))
                .addSecurityItem(new SecurityRequirement().addList(COOKIE_AUTH));
    }
}

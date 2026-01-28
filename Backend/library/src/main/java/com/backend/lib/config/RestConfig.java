package com.backend.lib.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.rest.core.config.RepositoryRestConfiguration;
import org.springframework.data.rest.webmvc.config.RepositoryRestConfigurer;
import org.springframework.http.HttpMethod;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

import com.backend.lib.entity.Book;
import com.backend.lib.entity.Message;
import com.backend.lib.entity.Review;

@Configuration
public class RestConfig implements RepositoryRestConfigurer {
	
	String theAllowedOrigins="https://localhost:3000";

    @Override
    public void configureRepositoryRestConfiguration(RepositoryRestConfiguration config, CorsRegistry cors) {
    	
    	//To get the ids of book
    	config.exposeIdsFor(Book.class);
    	config.exposeIdsFor(Review.class);
    	config.exposeIdsFor(Message.class);
        // The entity for which you want to disable methods
        disableHttpMethods(Book.class, config);
        disableHttpMethods(Review.class,config);
        disableHttpMethods(Message.class,config);
        // 2️⃣ Configure global CORS for Spring Data REST
        cors.addMapping(config.getBasePath()+ "/**").allowedOrigins(theAllowedOrigins);
        	
    }

    private void disableHttpMethods(Class<?> domainClass, RepositoryRestConfiguration config) {
        HttpMethod[] unsupportedActions = {
                HttpMethod.POST,
                HttpMethod.PUT,
                HttpMethod.PATCH,
                HttpMethod.DELETE
        };

        config.getExposureConfiguration()
                .forDomainType(domainClass)
                .withItemExposure((metadata, httpMethods) ->
                        httpMethods.disable(unsupportedActions))
                .withCollectionExposure((metadata, httpMethods) ->
                        httpMethods.disable(unsupportedActions));
    }
}


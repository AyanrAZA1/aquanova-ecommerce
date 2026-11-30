package com.ecommerce.project.config;

import com.google.cloud.Timestamp;
import org.modelmapper.Converter;
import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/*
 * Same idea as the original project: ModelMapper converts Firestore models -> response DTOs.
 * Firestore stores dates as com.google.cloud.Timestamp; API responses send ISO-8601 strings.
 */
@Configuration
public class AppConfig {

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        // STRICT: only map properties with exactly the same name (avoids phone <-> address.phone mix-ups)
        modelMapper.getConfiguration().setMatchingStrategy(MatchingStrategies.STRICT);
        Converter<Timestamp, String> timestampToIso = ctx ->
                ctx.getSource() == null ? null : ctx.getSource().toDate().toInstant().toString();
        modelMapper.addConverter(timestampToIso, Timestamp.class, String.class);
        return modelMapper;
    }
}

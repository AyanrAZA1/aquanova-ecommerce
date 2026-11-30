package com.ecommerce.project.Exception;

import com.ecommerce.project.Payload.APIResponce;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class MyGlobalExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(MyGlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> myMethodArgumentNotValidException(MethodArgumentNotValidException e) {
        Map<String, String> response = new HashMap<>();
        e.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = error instanceof FieldError fe ? fe.getField() : error.getObjectName();
            response.put(fieldName, error.getDefaultMessage());
        });
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<APIResponce> myResourceNotFoundException(ResourceNotFoundException e) {
        return new ResponseEntity<>(new APIResponce(e.getMessage(), false), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(APIException.class)
    public ResponseEntity<APIResponce> myAPIException(APIException e) {
        return new ResponseEntity<>(new APIResponce(e.getMessage(), false), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler({ForbiddenException.class, AccessDeniedException.class})
    public ResponseEntity<APIResponce> myForbiddenException(RuntimeException e) {
        return new ResponseEntity<>(new APIResponce(e.getMessage(), false), HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<APIResponce> myUnhandledException(Exception e) {
        logger.error("Unhandled error", e);
        return new ResponseEntity<>(new APIResponce("Something went wrong. Please try again.", false),
                HttpStatus.INTERNAL_SERVER_ERROR);
    }
}

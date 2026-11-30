package com.ecommerce.project.utils;

import com.ecommerce.project.Exception.APIException;
import com.google.api.core.ApiFuture;

import java.util.concurrent.ExecutionException;

/** Firestore Java SDK is async (ApiFuture). Our services are synchronous, so we block here in one place. */
public final class FirestoreUtils {

    private FirestoreUtils() {
    }

    public static <T> T await(ApiFuture<T> future) {
        try {
            return future.get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new APIException("Request interrupted");
        } catch (ExecutionException e) {
            Throwable cause = e.getCause();
            if (cause instanceof RuntimeException runtime) {
                throw runtime;
            }
            throw new IllegalStateException("Firestore operation failed", cause);
        }
    }
}

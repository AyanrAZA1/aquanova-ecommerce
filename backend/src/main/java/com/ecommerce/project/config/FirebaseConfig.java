package com.ecommerce.project.config;

import com.google.auth.oauth2.AccessToken;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.cloud.FirestoreClient;
import com.google.firebase.messaging.FirebaseMessaging;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Base64;

/*
 * Firebase Admin SDK setup. The backend is a trusted server, so it uses a service account:
 *  - verifies Firebase ID tokens sent by the mobile app / admin panel
 *  - reads & writes Firestore (bypasses security rules)
 *  - sends FCM push notifications
 */
@Configuration
public class FirebaseConfig {

    private static final Logger logger = LoggerFactory.getLogger(FirebaseConfig.class);

    @Value("${firebase.credentials.base64:}")
    private String credentialsBase64;

    @Value("${firebase.credentials.path:}")
    private String credentialsPath;

    @Value("${firebase.project-id:}")
    private String projectId;

    @Bean
    public FirebaseApp firebaseApp() throws IOException {
        if (!FirebaseApp.getApps().isEmpty()) {
            return FirebaseApp.getInstance();
        }
        FirebaseOptions.Builder builder = FirebaseOptions.builder().setCredentials(loadCredentials());
        if (projectId != null && !projectId.isBlank()) {
            builder.setProjectId(projectId);
        }
        logger.info("Initialising Firebase Admin SDK (project: {})", projectId);
        return FirebaseApp.initializeApp(builder.build());
    }

    private GoogleCredentials loadCredentials() throws IOException {
        if (credentialsBase64 != null && !credentialsBase64.isBlank()) {
            byte[] json = Base64.getDecoder().decode(credentialsBase64.trim());
            try (InputStream in = new ByteArrayInputStream(json)) {
                return GoogleCredentials.fromStream(in);
            }
        }
        if (credentialsPath != null && !credentialsPath.isBlank()) {
            try (InputStream in = new FileInputStream(credentialsPath)) {
                return GoogleCredentials.fromStream(in);
            }
        }
        if (System.getenv("FIRESTORE_EMULATOR_HOST") != null) {
            // Local Firebase Emulator Suite: no real credentials needed
            logger.warn("Using Firebase emulators at {}", System.getenv("FIRESTORE_EMULATOR_HOST"));
            return GoogleCredentials.create(new AccessToken("emulator-owner", null));
        }
        logger.warn("No Firebase credentials configured - falling back to Application Default Credentials");
        return GoogleCredentials.getApplicationDefault();
    }

    @Bean
    public Firestore firestore(FirebaseApp firebaseApp) {
        return FirestoreClient.getFirestore(firebaseApp);
    }

    @Bean
    public FirebaseAuth firebaseAuth(FirebaseApp firebaseApp) {
        return FirebaseAuth.getInstance(firebaseApp);
    }

    @Bean
    public FirebaseMessaging firebaseMessaging(FirebaseApp firebaseApp) {
        return FirebaseMessaging.getInstance(firebaseApp);
    }
}

package com.ecommerce.project.security.firebase;

import com.ecommerce.project.Model.AppRole;
import com.ecommerce.project.Model.User;
import com.ecommerce.project.Repositories.UserRepository;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Replaces the old JWT AuthTokenFilter.
 * The app logs in with Firebase Auth and sends "Authorization: Bearer <Firebase ID token>".
 * Here we verify the token with the Firebase Admin SDK (signature + expiry + project),
 * then load the user's role from Firestore and put it in the SecurityContext.
 *
 * Like the old filter, it never sends 401 itself - an unauthenticated request simply
 * continues and authorizeHttpRequests / AuthEntryPoint reject it where needed.
 */
@Component
public class FirebaseAuthFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(FirebaseAuthFilter.class);

    @Autowired
    private FirebaseAuth firebaseAuth;

    @Autowired
    private UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String idToken = header.substring(7).trim();
            try {
                FirebaseToken token = firebaseAuth.verifyIdToken(idToken);
                User user = userRepository.findById(token.getUid()).orElse(null);
                String role = user != null && user.getRole() != null ? user.getRole() : AppRole.CUSTOMER.name();
                String name = user != null && user.getName() != null ? user.getName() : token.getName();

                FirebaseUserPrincipal principal =
                        new FirebaseUserPrincipal(token.getUid(), token.getEmail(), name, role, user);
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        principal, null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (FirebaseAuthException e) {
                SecurityContextHolder.clearContext();
                logger.debug("Invalid Firebase ID token: {}", e.getMessage());
            } catch (Exception e) {
                SecurityContextHolder.clearContext();
                logger.error("Cannot set user authentication", e);
            }
        }
        filterChain.doFilter(request, response);
    }
}

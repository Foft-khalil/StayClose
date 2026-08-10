package com.isi.keepintouch_backend.security;

import com.isi.keepintouch_backend.user.User;
import com.isi.keepintouch_backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class CurrentUserProvider {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("Aucun utilisateur authentifié trouvé.");
        }

        String email = extractEmail(authentication);

        return userRepository.findByEmail(email)
                .orElseGet(() -> createGoogleUserIfNeeded(authentication, email));
    }

    private User createGoogleUserIfNeeded(Authentication authentication, String email) {
        if (authentication instanceof OAuth2AuthenticationToken oauthToken) {
            String nom = extractName(oauthToken);
            User user = new User();
            user.setEmail(email);
            user.setNom(nom != null ? nom : email);
            user.setMotDePasse(passwordEncoder.encode(UUID.randomUUID().toString()));
            return userRepository.save(user);
        }

        throw new IllegalStateException(
                "Aucun utilisateur trouvé pour l'email " + email +
                        " - inscris-toi d'abord via /api/auth/register avec ce même email"
        );
    }

    private String extractName(OAuth2AuthenticationToken oauthToken) {
        String name = oauthToken.getPrincipal().getAttribute("name");
        if (name != null && !name.isBlank()) {
            return name;
        }
        String givenName = oauthToken.getPrincipal().getAttribute("given_name");
        if (givenName != null && !givenName.isBlank()) {
            return givenName;
        }
        return oauthToken.getPrincipal().getAttribute("email");
    }

    private String extractEmail(Authentication authentication) {
        if (authentication instanceof OAuth2AuthenticationToken oauthToken) {
            return oauthToken.getPrincipal().getAttribute("email");
        }
        return authentication.getName();
    }
}
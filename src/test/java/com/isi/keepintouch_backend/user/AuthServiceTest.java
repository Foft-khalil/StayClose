package com.isi.keepintouch_backend.user;

import com.isi.keepintouch_backend.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void devrait_inscrire_un_nouvel_utilisateur_avec_succes() {
        // GIVEN
        RegisterRequest request = new RegisterRequest();
        request.setNom("Jaen Diop");
        request.setEmail("jaen@example.com");
        request.setMotDePasse("motdepasse123");

        when(userRepository.existsByEmail("jaen@example.com")).thenReturn(false);
        when(passwordEncoder.encode("motdepasse123")).thenReturn("hash_bcrypt_simule");
        when(jwtService.generateToken("jaen@example.com")).thenReturn("token_jwt_simule");

        // WHEN
        AuthResponse response = authService.register(request);

        // THEN
        assertThat(response.getEmail()).isEqualTo("jaen@example.com");
        assertThat(response.getNom()).isEqualTo("Jaen Diop");
        assertThat(response.getToken()).isEqualTo("token_jwt_simule");

        // Vérifie que le mot de passe sauvegardé est bien le hash, jamais le mot de passe en clair
        verify(userRepository).save(argThat(user ->
                user.getMotDePasse().equals("hash_bcrypt_simule")
        ));
    }

    @Test
    void devrait_refuser_inscription_si_email_deja_utilise() {
        // GIVEN
        RegisterRequest request = new RegisterRequest();
        request.setNom("Jaen Diop");
        request.setEmail("jaen@example.com");
        request.setMotDePasse("motdepasse123");

        when(userRepository.existsByEmail("jaen@example.com")).thenReturn(true);

        // WHEN / THEN
        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Un compte existe déjà avec cet email");

        // Vérifie qu'on n'a jamais tenté de sauvegarder dans ce cas
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void devrait_connecter_avec_identifiants_corrects() {
        // GIVEN
        User user = new User();
        user.setNom("Jaen Diop");
        user.setEmail("jaen@example.com");
        user.setMotDePasse("hash_bcrypt_simule");

        LoginRequest request = new LoginRequest();
        request.setEmail("jaen@example.com");
        request.setMotDePasse("motdepasse123");

        when(userRepository.findByEmail("jaen@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("motdepasse123", "hash_bcrypt_simule")).thenReturn(true);
        when(jwtService.generateToken("jaen@example.com")).thenReturn("token_jwt_simule");

        // WHEN
        AuthResponse response = authService.login(request);

        // THEN
        assertThat(response.getToken()).isEqualTo("token_jwt_simule");
        assertThat(response.getEmail()).isEqualTo("jaen@example.com");
    }

    @Test
    void devrait_refuser_connexion_si_mot_de_passe_incorrect() {
        // GIVEN
        User user = new User();
        user.setEmail("jaen@example.com");
        user.setMotDePasse("hash_bcrypt_simule");

        LoginRequest request = new LoginRequest();
        request.setEmail("jaen@example.com");
        request.setMotDePasse("mauvais_mot_de_passe");

        when(userRepository.findByEmail("jaen@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("mauvais_mot_de_passe", "hash_bcrypt_simule")).thenReturn(false);

        // WHEN / THEN
        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Email ou mot de passe incorrect");
    }

    @Test
    void devrait_refuser_connexion_si_email_inconnu() {
        // GIVEN
        LoginRequest request = new LoginRequest();
        request.setEmail("inconnu@example.com");
        request.setMotDePasse("motdepasse123");

        when(userRepository.findByEmail("inconnu@example.com")).thenReturn(Optional.empty());

        // WHEN / THEN
        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Email ou mot de passe incorrect");
    }
}
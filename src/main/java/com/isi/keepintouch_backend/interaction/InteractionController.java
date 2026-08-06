package com.isi.keepintouch_backend.interaction;

import com.isi.keepintouch_backend.contact.Contact;
import com.isi.keepintouch_backend.contact.ContactRepository;
import com.isi.keepintouch_backend.security.CurrentUserProvider;
import com.isi.keepintouch_backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/contacts/{contactId}/interactions")
@RequiredArgsConstructor
public class InteractionController {

    private final InteractionRepository interactionRepository;
    private final ContactRepository contactRepository;
    private final CurrentUserProvider currentUserProvider;

    @GetMapping
    public List<InteractionResponse> getHistorique(@PathVariable Long contactId) {
        User utilisateur = currentUserProvider.getCurrentUser();

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new IllegalArgumentException("Contact introuvable"));

        // Sécurité : vérifie que ce contact appartient bien à l'utilisateur connecté
        if (!contact.getUtilisateur().getId().equals(utilisateur.getId())) {
            throw new IllegalArgumentException("Ce contact ne vous appartient pas");
        }

        return interactionRepository.findByContactOrderByDateDesc(contact)
                .stream()
                .map(InteractionResponse::fromEntity)
                .toList();
    }
}
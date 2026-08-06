package com.isi.keepintouch_backend.ia;

import com.isi.keepintouch_backend.contact.Contact;
import com.isi.keepintouch_backend.contact.ContactRepository;
import com.isi.keepintouch_backend.security.CurrentUserProvider;
import com.isi.keepintouch_backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/contacts/{contactId}/suggestion")
@RequiredArgsConstructor
public class MessageSuggestionController {

    private final ContactRepository contactRepository;
    private final MessageSuggestionService messageSuggestionService;
    private final CurrentUserProvider currentUserProvider;

    @GetMapping
    public SuggestionResponse getSuggestion(@PathVariable Long contactId) {
        User utilisateur = currentUserProvider.getCurrentUser();

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new IllegalArgumentException("Contact introuvable"));

        if (!contact.getUtilisateur().getId().equals(utilisateur.getId())) {
            throw new IllegalArgumentException("Ce contact ne vous appartient pas");
        }

        String message = messageSuggestionService.suggererMessage(contact);

        return new SuggestionResponse(contact.getId(), contact.getNom(), message);
    }
}
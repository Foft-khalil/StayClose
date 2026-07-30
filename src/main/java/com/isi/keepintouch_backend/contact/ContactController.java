package com.isi.keepintouch_backend.contact;

import com.isi.keepintouch_backend.security.CurrentUserProvider;
import com.isi.keepintouch_backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactRepository contactRepository;
    private final CurrentUserProvider currentUserProvider;

    @GetMapping
    public List<ContactResponse> getAllContacts() {
        User currentUser = currentUserProvider.getCurrentUser();
        return contactRepository.findByUtilisateur(currentUser)
                .stream()
                .map(ContactResponse::fromEntity)
                .toList();
    }
}
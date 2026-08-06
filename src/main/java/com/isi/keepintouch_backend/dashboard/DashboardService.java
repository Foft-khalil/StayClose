package com.isi.keepintouch_backend.dashboard;

import com.isi.keepintouch_backend.contact.Contact;
import com.isi.keepintouch_backend.contact.ContactRepository;
import com.isi.keepintouch_backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ContactRepository contactRepository;

    // Retourne les contacts triés par urgence (les plus en retard en premier)
    public List<DashboardContactResponse> getContactsParUrgence(User utilisateur) {
        List<Contact> contacts = contactRepository.findByUtilisateur(utilisateur);

        return contacts.stream()
                .map(this::toDashboardResponse)
                .sorted(Comparator.comparing(DashboardContactResponse::getJoursDeRetard).reversed())
                .toList();
    }

    private DashboardContactResponse toDashboardResponse(Contact contact) {
        Long joursDeRetard = calculerJoursDeRetard(contact);
        boolean enRetard = joursDeRetard != null && joursDeRetard > 0;

        return new DashboardContactResponse(
                contact.getId(),
                contact.getNom(),
                contact.getCategorie(),
                contact.getDateDernierEchange(),
                contact.getFrequenceContactJours(),
                joursDeRetard != null ? joursDeRetard : Long.MIN_VALUE, // envoie les "inconnus" en dernier
                enRetard
        );
    }

    private Long calculerJoursDeRetard(Contact contact) {
        if (contact.getDateDernierEchange() == null || contact.getFrequenceContactJours() == null) {
            return null; // pas assez d'info
        }

        long joursDepuisDernierEchange = ChronoUnit.DAYS.between(
                contact.getDateDernierEchange(), LocalDate.now()
        );

        return joursDepuisDernierEchange - contact.getFrequenceContactJours();
    }
}
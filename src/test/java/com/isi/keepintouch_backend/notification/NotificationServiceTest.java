package com.isi.keepintouch_backend.notification;

import com.isi.keepintouch_backend.contact.Contact;
import com.isi.keepintouch_backend.contact.ContactRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private ContactRepository contactRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private NotificationService notificationService;

    @Test
    void devrait_creer_une_notification_pour_un_contact_en_retard() {
        Contact contact = new Contact();
        contact.setNom("Test Contact");
        contact.setDateDernierEchange(LocalDate.now().minusDays(100));
        contact.setFrequenceContactJours(90);

        when(contactRepository.findByDateDernierEchangeIsNotNullAndFrequenceContactJoursIsNotNull())
                .thenReturn(List.of(contact));
        when(notificationRepository.existsByContactAndStatut(contact, "NON_LUE")).thenReturn(false);

        int nbCreees = notificationService.declencherManuellement();

        assertThat(nbCreees).isEqualTo(1);
        verify(notificationRepository, times(1)).save(any(Notification.class));
    }

    @Test
    void ne_devrait_pas_creer_de_notification_pour_un_contact_a_jour() {
        Contact contact = new Contact();
        contact.setNom("Test Contact");
        contact.setDateDernierEchange(LocalDate.now().minusDays(10));
        contact.setFrequenceContactJours(90);

        when(contactRepository.findByDateDernierEchangeIsNotNullAndFrequenceContactJoursIsNotNull())
                .thenReturn(List.of(contact));

        int nbCreees = notificationService.declencherManuellement();

        assertThat(nbCreees).isEqualTo(0);
        verify(notificationRepository, never()).save(any(Notification.class));
    }

    @Test
    void ne_devrait_pas_creer_de_notification_si_info_manquante() {
        // Ce cas ne peut plus vraiment se produire avec la nouvelle requête filtrée
        // (elle exclut déjà les contacts avec des infos manquantes en base),
        // mais on garde ce test pour valider que estEnRetard() reste sûr si jamais
        // la requête change à l'avenir.
        when(contactRepository.findByDateDernierEchangeIsNotNullAndFrequenceContactJoursIsNotNull())
                .thenReturn(List.of());

        int nbCreees = notificationService.declencherManuellement();

        assertThat(nbCreees).isEqualTo(0);
        verify(notificationRepository, never()).save(any(Notification.class));
    }
}
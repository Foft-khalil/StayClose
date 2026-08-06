package com.isi.keepintouch_backend.ia;

import com.isi.keepintouch_backend.contact.Contact;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class MessageSuggestionService {

    @Value("${app.groq.api-key}")
    private String apiKey;

    @Value("${app.groq.model}")
    private String model;

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    public String suggererMessage(Contact contact) {
        String prompt = construirePrompt(contact);

        RestClient restClient = RestClient.create();

        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of(
                                "role", "system",
                                "content", "Tu aides à rédiger de courts messages chaleureux et naturels pour reprendre contact avec quelqu'un. Réponds uniquement avec le message, sans introduction ni explication, en français, 2-3 phrases maximum."
                        ),
                        Map.of("role", "user", "content", prompt)
                ),
                "max_tokens", 150
        );

        try {
            Map<String, Object> response = restClient.post()
                    .uri(GROQ_URL)
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .body(requestBody)
                    .retrieve()
                    .body(Map.class);

            return extraireMessage(response);

        } catch (Exception e) {
            log.error("Erreur lors de l'appel à Groq : {}", e.getMessage());
            return "Impossible de générer une suggestion pour le moment.";
        }
    }

    private String construirePrompt(Contact contact) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Rédige un message pour reprendre contact avec ").append(contact.getNom());
        prompt.append(", catégorie : ").append(traduireCategorie(contact.getCategorie())).append(".");

        if (contact.getDateDernierEchange() != null) {
            long jours = ChronoUnit.DAYS.between(contact.getDateDernierEchange(), LocalDate.now());
            prompt.append(" Le dernier échange remonte à environ ").append(jours).append(" jours.");
        } else {
            prompt.append(" Aucun échange récent enregistré.");
        }

        return prompt.toString();
    }

    private String traduireCategorie(String categorie) {
        return switch (categorie) {
            case "FAMILLE" -> "membre de la famille";
            case "AMI_PROCHE" -> "ami proche";
            case "COLLEGUE" -> "collègue";
            default -> "contact";
        };
    }

    @SuppressWarnings("unchecked")
    private String extraireMessage(Map<String, Object> response) {
        if (response == null || !response.containsKey("choices")) {
            return "Aucune suggestion disponible.";
        }

        List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
        if (choices.isEmpty()) {
            return "Aucune suggestion disponible.";
        }

        Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
        return (String) message.get("content");
    }
}
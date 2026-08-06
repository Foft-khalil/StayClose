package com.isi.keepintouch_backend.interaction;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class InteractionResponse {

    private Long id;
    private LocalDate date;
    private String type;
    private String note;
    private String source;

    public static InteractionResponse fromEntity(Interaction interaction) {
        return new InteractionResponse(
                interaction.getId(),
                interaction.getDate(),
                interaction.getType(),
                interaction.getNote(),
                interaction.getSource()
        );
    }
}
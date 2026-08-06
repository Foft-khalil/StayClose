package com.isi.keepintouch_backend.ia;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SuggestionResponse {
    private Long contactId;
    private String contactNom;
    private String messageSuggere;
}
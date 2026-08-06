package com.isi.keepintouch_backend.dashboard;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class DashboardContactResponse {

    private Long id;
    private String nom;
    private String categorie;
    private LocalDate dateDernierEchange;
    private Integer frequenceContactJours;
    private Long joursDeRetard;   // négatif ou nul = pas en retard
    private boolean enRetard;
}
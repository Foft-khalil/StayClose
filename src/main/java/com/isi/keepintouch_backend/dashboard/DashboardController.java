package com.isi.keepintouch_backend.dashboard;

import com.isi.keepintouch_backend.security.CurrentUserProvider;
import com.isi.keepintouch_backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final CurrentUserProvider currentUserProvider;

    @GetMapping("/contacts")
    public List<DashboardContactResponse> getDashboard() {
        User utilisateur = currentUserProvider.getCurrentUser();
        return dashboardService.getContactsParUrgence(utilisateur);
    }
}
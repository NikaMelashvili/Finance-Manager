package com.melashvili.bank_backend.controller;

import com.melashvili.bank_backend.model.dto.AnalysisResponse;
import com.melashvili.bank_backend.security.AuthenticatedUser;
import com.melashvili.bank_backend.services.AnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analysis")
@RequiredArgsConstructor
public class AnalysisController {

    private final AnalysisService analysisService;

    @PostMapping
    public AnalysisResponse analyse(@AuthenticationPrincipal AuthenticatedUser principal) {
        return analysisService.analyse(principal.id());
    }

    /** The most recent analysis, or 204 if the user has never run one. */
    @GetMapping("/latest")
    public ResponseEntity<AnalysisResponse> latest(@AuthenticationPrincipal AuthenticatedUser principal) {
        return analysisService.latest(principal.id())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}

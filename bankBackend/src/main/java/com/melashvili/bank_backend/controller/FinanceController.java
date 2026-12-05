package com.melashvili.bank_backend.controller;

import com.melashvili.bank_backend.model.dto.FinancialRecordRequest;
import com.melashvili.bank_backend.model.dto.FinancialRecordResponse;
import com.melashvili.bank_backend.security.AuthenticatedUser;
import com.melashvili.bank_backend.services.FinanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/finance")
@RequiredArgsConstructor
public class FinanceController {

    private final FinanceService financeService;

    @GetMapping
    public List<FinancialRecordResponse> list(@AuthenticationPrincipal AuthenticatedUser principal) {
        return financeService.list(principal.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FinancialRecordResponse create(@AuthenticationPrincipal AuthenticatedUser principal,
                                          @Valid @RequestBody FinancialRecordRequest request) {
        return financeService.create(principal.id(), request);
    }

    @PutMapping("/{id}")
    public FinancialRecordResponse update(@AuthenticationPrincipal AuthenticatedUser principal,
                                          @PathVariable Long id,
                                          @Valid @RequestBody FinancialRecordRequest request) {
        return financeService.update(principal.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthenticatedUser principal, @PathVariable Long id) {
        financeService.delete(principal.id(), id);
    }
}

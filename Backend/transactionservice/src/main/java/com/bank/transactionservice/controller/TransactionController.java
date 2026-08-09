package com.bank.transactionservice.controller;

import com.bank.transactionservice.dto.TransactionRequest;
import com.bank.transactionservice.dto.TransactionResponse;
import com.bank.transactionservice.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(
            TransactionService transactionService) {

        this.transactionService = transactionService;
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
            @Valid @RequestBody TransactionRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        transactionService.createTransaction(
                                request
                        )
                );
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>>
    getAllTransactions() {

        return ResponseEntity.ok(
                transactionService.getAllTransactions()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransaction(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                transactionService.getTransaction(id)
        );
    }

    @GetMapping("/reference/{reference}")
    public ResponseEntity<TransactionResponse> getByReference(
            @PathVariable String reference) {

        return ResponseEntity.ok(
                transactionService.getByReference(reference)
        );
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<TransactionResponse>>
    getAccountTransactions(
            @PathVariable Long accountId) {

        return ResponseEntity.ok(
                transactionService.getAccountTransactions(
                        accountId
                )
        );
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<TransactionResponse>>
    getCustomerTransactions(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
                transactionService.getCustomerTransactions(
                        customerId
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTransaction(
            @PathVariable Long id) {

        transactionService.deleteTransaction(id);

        return ResponseEntity.ok(
                "Transaction deleted successfully"
        );
    }
}
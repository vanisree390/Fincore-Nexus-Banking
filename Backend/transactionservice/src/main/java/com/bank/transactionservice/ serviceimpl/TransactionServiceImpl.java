package com.bank.transactionservice.serviceimpl;

import com.bank.transactionservice.dto.TransactionRequest;
import com.bank.transactionservice.dto.TransactionResponse;
import com.bank.transactionservice.entity.Transaction;
import com.bank.transactionservice.repository.TransactionRepository;
import com.bank.transactionservice.service.TransactionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class TransactionServiceImpl
        implements TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionServiceImpl(
            TransactionRepository transactionRepository) {

        this.transactionRepository = transactionRepository;
    }

    @Override
    @Transactional
    public TransactionResponse createTransaction(
            TransactionRequest request) {

        Transaction transaction = new Transaction();

        transaction.setTransactionReference(
                generateReference()
        );

        transaction.setAccountId(
                request.getAccountId()
        );

        transaction.setCustomerId(
                request.getCustomerId()
        );

        transaction.setAmount(
                request.getAmount()
        );

        transaction.setTransactionType(
                request.getTransactionType().toUpperCase()
        );

        transaction.setDescription(
                request.getDescription()
        );

        transaction.setStatus("SUCCESS");

        Transaction saved =
                transactionRepository.save(transaction);

        return mapToResponse(saved);
    }

    @Override
    public TransactionResponse getTransaction(Long id) {

        Transaction transaction =
                transactionRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Transaction not found: " + id
                                ));

        return mapToResponse(transaction);
    }

    @Override
    public TransactionResponse getByReference(
            String reference) {

        Transaction transaction =
                transactionRepository
                        .findByTransactionReference(reference)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Transaction not found: "
                                                + reference
                                ));

        return mapToResponse(transaction);
    }

    @Override
    public List<TransactionResponse> getAllTransactions() {

        return transactionRepository
                .findAllByOrderByTransactionDateDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<TransactionResponse> getAccountTransactions(
            Long accountId) {

        return transactionRepository
                .findByAccountIdOrderByTransactionDateDesc(
                        accountId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<TransactionResponse> getCustomerTransactions(
            Long customerId) {

        return transactionRepository
                .findByCustomerIdOrderByTransactionDateDesc(
                        customerId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public void deleteTransaction(Long id) {

        Transaction transaction =
                transactionRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Transaction not found: " + id
                                ));

        transactionRepository.delete(transaction);
    }

    private String generateReference() {

        return "TXN-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 16)
                        .toUpperCase();
    }

    private TransactionResponse mapToResponse(
            Transaction transaction) {

        TransactionResponse response =
                new TransactionResponse();

        response.setId(transaction.getId());

        response.setTransactionReference(
                transaction.getTransactionReference()
        );

        response.setAccountId(
                transaction.getAccountId()
        );

        response.setCustomerId(
                transaction.getCustomerId()
        );

        response.setAmount(
                transaction.getAmount()
        );

        response.setTransactionType(
                transaction.getTransactionType()
        );

        response.setStatus(
                transaction.getStatus()
        );

        response.setDescription(
                transaction.getDescription()
        );

        response.setTransactionDate(
                transaction.getTransactionDate()
        );

        return response;
    }
}
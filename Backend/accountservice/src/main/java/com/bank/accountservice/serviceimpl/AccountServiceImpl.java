package com.bank.accountservice.serviceimpl;

import com.bank.accountservice.dto.AccountRequest;
import com.bank.accountservice.dto.AccountResponse;
import com.bank.accountservice.entity.Account;
import com.bank.accountservice.repository.AccountRepository;
import com.bank.accountservice.service.AccountService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;

    public AccountServiceImpl(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    @Override
    @Transactional
    public AccountResponse createAccount(AccountRequest request) {

        Account account = new Account();

        account.setAccountNumber(generateAccountNumber());
        account.setCustomerId(request.getCustomerId());
        account.setAccountType(request.getAccountType());

        BigDecimal initialDeposit = request.getInitialDeposit();

        if (initialDeposit == null) {
            initialDeposit = BigDecimal.ZERO;
        }

        account.setBalance(initialDeposit);

        if (request.getCurrency() == null ||
                request.getCurrency().isBlank()) {
            account.setCurrency("INR");
        } else {
            account.setCurrency(request.getCurrency());
        }

        account.setStatus("ACTIVE");

        return mapToResponse(accountRepository.save(account));
    }

    @Override
    public AccountResponse getAccount(Long id) {

        Account account = findAccount(id);

        return mapToResponse(account);
    }

    @Override
    public AccountResponse getByAccountNumber(String accountNumber) {

        Account account = accountRepository
                .findByAccountNumber(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Account not found: " + accountNumber));

        return mapToResponse(account);
    }

    @Override
    public List<AccountResponse> getCustomerAccounts(Long customerId) {

        return accountRepository.findByCustomerId(customerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<AccountResponse> getAllAccounts() {

        return accountRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public AccountResponse deposit(Long id, BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException(
                    "Deposit amount must be greater than zero");
        }

        Account account = findAccount(id);

        account.setBalance(
                account.getBalance().add(amount)
        );

        return mapToResponse(accountRepository.save(account));
    }

    @Override
    @Transactional
    public AccountResponse withdraw(Long id, BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException(
                    "Withdrawal amount must be greater than zero");
        }

        Account account = findAccount(id);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        account.setBalance(
                account.getBalance().subtract(amount)
        );

        return mapToResponse(accountRepository.save(account));
    }

    @Override
    public AccountResponse activate(Long id) {

        Account account = findAccount(id);

        account.setStatus("ACTIVE");

        return mapToResponse(accountRepository.save(account));
    }

    @Override
    public AccountResponse deactivate(Long id) {

        Account account = findAccount(id);

        account.setStatus("INACTIVE");

        return mapToResponse(accountRepository.save(account));
    }

    @Override
    public void deleteAccount(Long id) {

        Account account = findAccount(id);

        accountRepository.delete(account);
    }

    private Account findAccount(Long id) {

        return accountRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Account not found with id: " + id));
    }

    private String generateAccountNumber() {

        String number;

        do {
            number = "ACC" +
                    UUID.randomUUID()
                            .toString()
                            .replace("-", "")
                            .substring(0, 12)
                            .toUpperCase();

        } while (accountRepository.existsByAccountNumber(number));

        return number;
    }

    private AccountResponse mapToResponse(Account account) {

        AccountResponse response = new AccountResponse();

        response.setId(account.getId());
        response.setAccountNumber(account.getAccountNumber());
        response.setCustomerId(account.getCustomerId());
        response.setAccountType(account.getAccountType());
        response.setBalance(account.getBalance());
        response.setCurrency(account.getCurrency());
        response.setStatus(account.getStatus());
        response.setCreatedAt(account.getCreatedAt());
        response.setUpdatedAt(account.getUpdatedAt());

        return response;
    }
}
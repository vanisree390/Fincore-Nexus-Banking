package com.bank.loanservice.serviceimpl;

import com.bank.loanservice.dto.LoanRequest;
import com.bank.loanservice.dto.LoanResponse;
import com.bank.loanservice.entity.Loan;
import com.bank.loanservice.repository.LoanRepository;
import com.bank.loanservice.service.LoanService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class LoanServiceImpl implements LoanService {

    private final LoanRepository loanRepository;

    public LoanServiceImpl(LoanRepository loanRepository) {
        this.loanRepository = loanRepository;
    }

    @Override
    @Transactional
    public LoanResponse createLoan(LoanRequest request) {

        Loan loan = new Loan();

        loan.setLoanNumber(generateLoanNumber());
        loan.setCustomerId(request.getCustomerId());
        loan.setLoanAmount(request.getLoanAmount());
        loan.setInterestRate(request.getInterestRate());
        loan.setTenureMonths(request.getTenureMonths());
        loan.setLoanType(request.getLoanType().toUpperCase());
        loan.setStatus("PENDING");
        loan.setOutstandingAmount(request.getLoanAmount());

        return mapToResponse(loanRepository.save(loan));
    }

    @Override
    public LoanResponse getLoan(Long id) {

        return mapToResponse(findLoan(id));
    }

    @Override
    public LoanResponse getByLoanNumber(String loanNumber) {

        Loan loan = loanRepository.findByLoanNumber(loanNumber)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Loan not found: " + loanNumber));

        return mapToResponse(loan);
    }

    @Override
    public List<LoanResponse> getAllLoans() {

        return loanRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<LoanResponse> getCustomerLoans(Long customerId) {

        return loanRepository.findByCustomerId(customerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<LoanResponse> getLoansByStatus(String status) {

        return loanRepository.findByStatus(status.toUpperCase())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public LoanResponse approveLoan(Long id) {

        Loan loan = findLoan(id);

        if (!loan.getStatus().equals("PENDING")) {
            throw new RuntimeException(
                    "Only pending loans can be approved");
        }

        loan.setStatus("APPROVED");

        return mapToResponse(loanRepository.save(loan));
    }

    @Override
    @Transactional
    public LoanResponse rejectLoan(Long id) {

        Loan loan = findLoan(id);

        if (!loan.getStatus().equals("PENDING")) {
            throw new RuntimeException(
                    "Only pending loans can be rejected");
        }

        loan.setStatus("REJECTED");

        return mapToResponse(loanRepository.save(loan));
    }

    @Override
    @Transactional
    public LoanResponse closeLoan(Long id) {

        Loan loan = findLoan(id);

        loan.setStatus("CLOSED");
        loan.setOutstandingAmount(BigDecimal.ZERO);

        return mapToResponse(loanRepository.save(loan));
    }

    @Override
    @Transactional
    public LoanResponse repayLoan(
            Long id,
            BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {

            throw new RuntimeException(
                    "Repayment amount must be greater than zero");
        }

        Loan loan = findLoan(id);

        if (!loan.getStatus().equals("APPROVED")) {
            throw new RuntimeException(
                    "Only approved loans can receive repayments");
        }

        if (loan.getOutstandingAmount()
                .compareTo(amount) < 0) {

            throw new RuntimeException(
                    "Repayment exceeds outstanding amount");
        }

        BigDecimal remaining =
                loan.getOutstandingAmount()
                        .subtract(amount);

        loan.setOutstandingAmount(remaining);

        if (remaining.compareTo(BigDecimal.ZERO) == 0) {
            loan.setStatus("CLOSED");
        }

        return mapToResponse(loanRepository.save(loan));
    }

    @Override
    public void deleteLoan(Long id) {

        Loan loan = findLoan(id);

        loanRepository.delete(loan);
    }

    private Loan findLoan(Long id) {

        return loanRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Loan not found with id: " + id));
    }

    private String generateLoanNumber() {

        return "LOAN-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();
    }

    private LoanResponse mapToResponse(Loan loan) {

        LoanResponse response = new LoanResponse();

        response.setId(loan.getId());
        response.setLoanNumber(loan.getLoanNumber());
        response.setCustomerId(loan.getCustomerId());
        response.setLoanAmount(loan.getLoanAmount());
        response.setInterestRate(loan.getInterestRate());
        response.setTenureMonths(loan.getTenureMonths());
        response.setLoanType(loan.getLoanType());
        response.setStatus(loan.getStatus());
        response.setOutstandingAmount(
                loan.getOutstandingAmount());
        response.setCreatedAt(loan.getCreatedAt());
        response.setUpdatedAt(loan.getUpdatedAt());

        return response;
    }
}
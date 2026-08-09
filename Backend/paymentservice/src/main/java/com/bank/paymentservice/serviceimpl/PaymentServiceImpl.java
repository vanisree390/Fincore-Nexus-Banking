package com.bank.paymentservice.serviceimpl;

import com.bank.paymentservice.dto.PaymentRequest;
import com.bank.paymentservice.dto.PaymentResponse;
import com.bank.paymentservice.entity.Payment;
import com.bank.paymentservice.repository.PaymentRepository;
import com.bank.paymentservice.service.PaymentService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;

    @Value("${account.service.url:http://localhost:8082}")
    private String accountServiceUrl;

    public PaymentServiceImpl(
            PaymentRepository paymentRepository,
            RestTemplate restTemplate) {

        this.paymentRepository = paymentRepository;
        this.restTemplate = restTemplate;
    }

    // =====================================================
    // CREATE PAYMENT
    // =====================================================

    @Override
    @Transactional
    public PaymentResponse createPayment(
            PaymentRequest request) {

        if (request.getAccountId() == null) {
            throw new RuntimeException(
                    "Account ID is required");
        }

        if (request.getAmount() == null ||
                request.getAmount()
                        .compareTo(BigDecimal.ZERO) <= 0) {

            throw new RuntimeException(
                    "Payment amount must be greater than zero");
        }

        // -------------------------------------------------
        // CREATE PAYMENT
        // -------------------------------------------------

        Payment payment = new Payment();

        payment.setPaymentReference(
                generatePaymentReference());

        payment.setCustomerId(
                request.getCustomerId());

        payment.setAccountId(
                request.getAccountId());

        payment.setLoanId(
                request.getLoanId());

        payment.setAmount(
                request.getAmount());

        payment.setPaymentType(
                request.getPaymentType()
                        .toUpperCase());

        payment.setPaymentMethod(
                request.getPaymentMethod()
                        .toUpperCase());

        payment.setDescription(
                request.getDescription());

        // -------------------------------------------------
        // IMPORTANT:
        // PAYMENT STARTS AS PENDING
        //
        // DO NOT DEDUCT MONEY HERE.
        // Money will be deducted only inside
        // processPayment().
        // -------------------------------------------------

        payment.setStatus("PENDING");

        payment = paymentRepository.save(payment);

        return mapToResponse(payment);
    }

    // =====================================================
    // GET PAYMENT
    // =====================================================

    @Override
    public PaymentResponse getPayment(Long id) {

        return mapToResponse(
                findPayment(id));
    }

    // =====================================================
    // GET BY REFERENCE
    // =====================================================

    @Override
    public PaymentResponse getByReference(
            String reference) {

        Payment payment =
                paymentRepository
                        .findByPaymentReference(reference)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found: "
                                                + reference));

        return mapToResponse(payment);
    }

    // =====================================================
    // GET ALL
    // =====================================================

    @Override
    public List<PaymentResponse> getAllPayments() {

        return paymentRepository
                .findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // CUSTOMER PAYMENTS
    // =====================================================

    @Override
    public List<PaymentResponse> getCustomerPayments(
            Long customerId) {

        return paymentRepository
                .findByCustomerId(customerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // ACCOUNT PAYMENTS
    // =====================================================

    @Override
    public List<PaymentResponse> getAccountPayments(
            Long accountId) {

        return paymentRepository
                .findByAccountId(accountId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // LOAN PAYMENTS
    // =====================================================

    @Override
    public List<PaymentResponse> getLoanPayments(
            Long loanId) {

        return paymentRepository
                .findByLoanId(loanId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // STATUS
    // =====================================================

    @Override
    public List<PaymentResponse> getPaymentsByStatus(
            String status) {

        return paymentRepository
                .findByStatus(status.toUpperCase())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // PROCESS PAYMENT
    // =====================================================

    @Override
    @Transactional
    public PaymentResponse processPayment(Long id) {

        Payment payment = findPayment(id);

        // -------------------------------------------------
        // PAYMENT MUST BE PENDING
        // -------------------------------------------------

        if (!"PENDING".equalsIgnoreCase(
                payment.getStatus())) {

            throw new RuntimeException(
                    "Only pending payments can be processed");
        }

        if (payment.getAccountId() == null) {

            payment.setStatus("FAILED");
            paymentRepository.save(payment);

            throw new RuntimeException(
                    "Payment does not have an account ID");
        }

        // -------------------------------------------------
        // DEDUCT MONEY FROM ACCOUNT
        // -------------------------------------------------

        try {

            String withdrawUrl =
                    accountServiceUrl
                            + "/api/accounts/"
                            + payment.getAccountId()
                            + "/withdraw?amount="
                            + payment.getAmount();

            restTemplate.put(
                    withdrawUrl,
                    null);

        } catch (Exception e) {

            // -------------------------------------------------
            // WITHDRAW FAILED
            // -------------------------------------------------

            payment.setStatus("FAILED");

            paymentRepository.save(payment);

            String message = e.getMessage();

            if (message == null ||
                    message.trim().isEmpty()) {

                message =
                        "Insufficient balance or unable to withdraw amount.";
            }

            throw new RuntimeException(
                    "Payment failed: "
                            + message);
        }

        // -------------------------------------------------
        // WITHDRAW SUCCESSFUL
        // -------------------------------------------------

        payment.setStatus("SUCCESS");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    // =====================================================
    // FAIL PAYMENT
    // =====================================================

    @Override
    @Transactional
    public PaymentResponse failPayment(Long id) {

        Payment payment = findPayment(id);

        if (!"PENDING".equalsIgnoreCase(
                payment.getStatus())) {

            throw new RuntimeException(
                    "Only pending payments can fail");
        }

        payment.setStatus("FAILED");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    // =====================================================
    // CANCEL PAYMENT
    // =====================================================

    @Override
    @Transactional
    public PaymentResponse cancelPayment(Long id) {

        Payment payment = findPayment(id);

        if (!"PENDING".equalsIgnoreCase(
                payment.getStatus())) {

            throw new RuntimeException(
                    "Only pending payments can be cancelled");
        }

        payment.setStatus("CANCELLED");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    // =====================================================
    // DELETE
    // =====================================================

    @Override
    public void deletePayment(Long id) {

        Payment payment = findPayment(id);

        paymentRepository.delete(payment);
    }

    // =====================================================
    // FIND PAYMENT
    // =====================================================

    private Payment findPayment(Long id) {

        return paymentRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Payment not found with id: "
                                        + id));
    }

    // =====================================================
    // GENERATE REFERENCE
    // =====================================================

    private String generatePaymentReference() {

        return "PAY-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();
    }

    // =====================================================
    // MAP RESPONSE
    // =====================================================

    private PaymentResponse mapToResponse(
            Payment payment) {

        PaymentResponse response =
                new PaymentResponse();

        response.setId(
                payment.getId());

        response.setPaymentReference(
                payment.getPaymentReference());

        response.setCustomerId(
                payment.getCustomerId());

        response.setAccountId(
                payment.getAccountId());

        response.setLoanId(
                payment.getLoanId());

        response.setAmount(
                payment.getAmount());

        response.setPaymentType(
                payment.getPaymentType());

        response.setPaymentMethod(
                payment.getPaymentMethod());

        response.setStatus(
                payment.getStatus());

        response.setDescription(
                payment.getDescription());

        response.setCreatedAt(
                payment.getCreatedAt());

        response.setUpdatedAt(
                payment.getUpdatedAt());

        return response;
    }
}
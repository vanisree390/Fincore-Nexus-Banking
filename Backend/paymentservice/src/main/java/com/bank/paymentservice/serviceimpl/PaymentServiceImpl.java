package com.bank.paymentservice.serviceimpl;

import com.bank.paymentservice.dto.PaymentRequest;
import com.bank.paymentservice.dto.PaymentResponse;
import com.bank.paymentservice.entity.Payment;
import com.bank.paymentservice.repository.PaymentRepository;
import com.bank.paymentservice.service.PaymentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentServiceImpl(
            PaymentRepository paymentRepository) {

        this.paymentRepository = paymentRepository;
    }

    @Override
    @Transactional
    public PaymentResponse createPayment(
            PaymentRequest request) {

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

        payment.setStatus("PENDING");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    @Override
    public PaymentResponse getPayment(Long id) {

        return mapToResponse(findPayment(id));
    }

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

    @Override
    public List<PaymentResponse> getAllPayments() {

        return paymentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<PaymentResponse> getCustomerPayments(
            Long customerId) {

        return paymentRepository
                .findByCustomerId(customerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<PaymentResponse> getAccountPayments(
            Long accountId) {

        return paymentRepository
                .findByAccountId(accountId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<PaymentResponse> getLoanPayments(
            Long loanId) {

        return paymentRepository
                .findByLoanId(loanId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<PaymentResponse> getPaymentsByStatus(
            String status) {

        return paymentRepository
                .findByStatus(status.toUpperCase())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public PaymentResponse processPayment(Long id) {

        Payment payment = findPayment(id);

        if (!payment.getStatus().equals("PENDING")) {
            throw new RuntimeException(
                    "Only pending payments can be processed");
        }

        payment.setStatus("SUCCESS");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    @Override
    @Transactional
    public PaymentResponse failPayment(Long id) {

        Payment payment = findPayment(id);

        if (!payment.getStatus().equals("PENDING")) {
            throw new RuntimeException(
                    "Only pending payments can fail");
        }

        payment.setStatus("FAILED");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    @Override
    @Transactional
    public PaymentResponse cancelPayment(Long id) {

        Payment payment = findPayment(id);

        if (!payment.getStatus().equals("PENDING")) {
            throw new RuntimeException(
                    "Only pending payments can be cancelled");
        }

        payment.setStatus("CANCELLED");

        return mapToResponse(
                paymentRepository.save(payment));
    }

    @Override
    public void deletePayment(Long id) {

        Payment payment = findPayment(id);

        paymentRepository.delete(payment);
    }

    private Payment findPayment(Long id) {

        return paymentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Payment not found with id: "
                                        + id));
    }

    private String generatePaymentReference() {

        return "PAY-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();
    }

    private PaymentResponse mapToResponse(
            Payment payment) {

        PaymentResponse response =
                new PaymentResponse();

        response.setId(payment.getId());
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
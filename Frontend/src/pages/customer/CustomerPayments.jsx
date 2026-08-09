import { useEffect, useState } from "react";
import axios from "axios";

import {
    CreditCard,
    RefreshCw,
    Search,
    Eye,
    X,
    Plus,
} from "lucide-react";

import CustomerLayout from "../../components/layout/CustomerLayout";
import "./CustomerPayments.css";

const API_URL = "http://localhost:8080/api/payments";

function CustomerPayments() {

    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    // NEW PAYMENT MODAL
    const [showNewPayment, setShowNewPayment] = useState(false);

    const [paymentForm, setPaymentForm] = useState({
        accountId: "",
        paymentType: "BANK_TRANSFER",
        amount: "",
        description: "",
    });

    const [creatingPayment, setCreatingPayment] = useState(false);
    const [paymentCreateError, setPaymentCreateError] = useState("");

    // =====================================================
    // GET LOGGED-IN CUSTOMER
    // =====================================================

    const getLoggedInUser = () => {

        try {

            const user =
                JSON.parse(
                    localStorage.getItem("user") || "{}"
                );

            return user;

        } catch (err) {

            console.error(
                "Unable to read logged-in user:",
                err
            );

            return {};

        }

    };

    // =====================================================
    // GET CUSTOMER ID
    // =====================================================

    const getCustomerId = () => {

        const user = getLoggedInUser();

        return (
            user.customerId ||
            user.id ||
            null
        );

    };

    // =====================================================
    // LOAD PAYMENTS
    // =====================================================

    const loadPayments = async () => {

        try {

            setLoading(true);
            setError("");

            const customerId =
                getCustomerId();

            console.log(
                "Customer Payments - Customer ID:",
                customerId
            );

            if (!customerId) {

                setError(
                    "Customer ID was not found. Please login again."
                );

                setLoading(false);

                return;
            }

            const response =
                await axios.get(API_URL);

            const data =
                Array.isArray(response.data)
                    ? response.data
                    : response.data?.content ||
                    response.data?.payments ||
                    [];

            console.log(
                "All payments:",
                data
            );

            // ONLY CURRENT CUSTOMER PAYMENTS
            const customerPayments =
                data.filter(
                    (payment) =>
                        String(
                            payment.customerId
                        ) ===
                        String(customerId)
                );

            console.log(
                "Customer payments:",
                customerPayments
            );

            setPayments(
                customerPayments
            );

        } catch (err) {

            console.error(
                "Customer Payment Service error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load your payments. Make sure Payment Service and API Gateway are running."
            );

        } finally {

            setLoading(false);

        }

    };

    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {

        loadPayments();

    }, []);

    // =====================================================
    // SEARCH
    // =====================================================

    useEffect(() => {

        const keyword =
            search
                .toLowerCase()
                .trim();

        if (!keyword) {

            setFilteredPayments(
                payments
            );

            return;

        }

        const result =
            payments.filter(
                (payment) =>
                    [
                        payment.paymentId,
                        payment.paymentType,
                        payment.type,
                        payment.status,
                        payment.paymentStatus,
                        payment.accountId,
                        payment.amount,
                    ]
                        .filter(
                            (value) =>
                                value !== null &&
                                value !== undefined
                        )
                        .some(
                            (value) =>
                                String(value)
                                    .toLowerCase()
                                    .includes(
                                        keyword
                                    )
                        )
            );

        setFilteredPayments(
            result
        );

    }, [payments, search]);

    // =====================================================
    // STATUS
    // =====================================================

    const getStatus = (payment) => {

        return String(
            payment.status ||
            payment.paymentStatus ||
            "PENDING"
        ).toUpperCase();

    };

    // =====================================================
    // AMOUNT
    // =====================================================

    const getAmount = (payment) => {

        return Number(
            payment.amount ||
            payment.paymentAmount ||
            0
        );

    };

    // =====================================================
    // VIEW PAYMENT
    // =====================================================

    const viewPayment = (payment) => {

        setSelectedPayment(
            payment
        );

        setShowDetails(true);

    };

    // =====================================================
    // CLOSE DETAILS
    // =====================================================

    const closeDetails = () => {

        setSelectedPayment(null);

        setShowDetails(false);

    };

    // =====================================================
    // NEW PAYMENT
    // =====================================================

    const openNewPayment = () => {

        setPaymentCreateError("");

        setPaymentForm({
            accountId: "",
            paymentType: "BANK_TRANSFER",
            amount: "",
            description: "",
        });

        setShowNewPayment(true);

    };

    // =====================================================
    // CLOSE NEW PAYMENT
    // =====================================================

    const closeNewPayment = () => {

        if (creatingPayment) {
            return;
        }

        setShowNewPayment(false);

        setPaymentCreateError("");

    };

    // =====================================================
    // FORM CHANGE
    // =====================================================

    const handlePaymentChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setPaymentForm(
            (previous) => ({
                ...previous,
                [name]: value,
            })
        );

    };

    // =====================================================
    // CREATE PAYMENT
    // =====================================================

    const handleCreatePayment = async (e) => {

        e.preventDefault();

        setPaymentCreateError("");

        const customerId =
            getCustomerId();

        if (!customerId) {

            setPaymentCreateError(
                "Customer ID was not found."
            );

            return;

        }

        if (
            !paymentForm.accountId ||
            !paymentForm.amount
        ) {

            setPaymentCreateError(
                "Please enter Account ID and Amount."
            );

            return;

        }

        try {

            setCreatingPayment(true);

            const payload = {

                customerId:
                customerId,

                accountId:
                paymentForm.accountId,

                paymentType:
                paymentForm.paymentType,

                amount:
                    Number(
                        paymentForm.amount
                    ),

                description:
                paymentForm.description,

                status:
                    "PENDING",

            };

            console.log(
                "Creating payment:",
                payload
            );

            await axios.post(
                API_URL,
                payload
            );

            // CLOSE MODAL
            setShowNewPayment(
                false
            );

            // RESET
            setPaymentForm({
                accountId: "",
                paymentType:
                    "BANK_TRANSFER",
                amount: "",
                description: "",
            });

            // REFRESH PAYMENTS
            await loadPayments();

        } catch (err) {

            console.error(
                "Create payment error:",
                err
            );

            setPaymentCreateError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to create payment. Please check Payment Service."
            );

        } finally {

            setCreatingPayment(false);

        }

    };

    // =====================================================
    // STATISTICS
    // =====================================================

    const totalPayments =
        payments.length;

    const successfulPayments =
        payments.filter(
            (payment) => {

                const status =
                    getStatus(payment);

                return (
                    status === "COMPLETED" ||
                    status === "SUCCESS" ||
                    status === "SUCCESSFUL"
                );

            }
        ).length;

    const pendingPayments =
        payments.filter(
            (payment) =>
                getStatus(payment) ===
                "PENDING"
        ).length;

    const totalVolume =
        payments.reduce(
            (sum, payment) =>
                sum +
                getAmount(payment),
            0
        );

    // =====================================================
    // UI
    // =====================================================

    return (

        <CustomerLayout>

            <div className="customer-payments-page">

                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="customer-payments-header">

                    <div>

                        <span className="customer-payments-eyebrow">
                            FINCORE NEXUS / MY PAYMENTS
                        </span>

                        <h1>
                            My Payments
                        </h1>

                        <p>
                            View and monitor your payment
                            transactions.
                        </p>

                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            alignItems: "center",
                        }}
                    >

                        {/* NEW PAYMENT */}

                        <button
                            type="button"
                            className="customer-new-payment-button"
                            onClick={
                                openNewPayment
                            }
                        >

                            <Plus
                                size={17}
                            />

                            New Payment

                        </button>


                        {/* REFRESH */}

                        <button
                            type="button"
                            className="customer-payments-refresh"
                            onClick={
                                loadPayments
                            }
                        >

                            <RefreshCw
                                size={17}
                            />

                            Refresh

                        </button>

                    </div>

                </div>


                {/* =================================================
                    SERVICE
                ================================================= */}

                <div className="customer-payment-service-banner">

                    <div>

                        <span className="customer-payment-live-dot"></span>

                        <div>

                            <strong>
                                Payment Service
                            </strong>

                            <span>
                                Your payment transaction information
                            </span>

                        </div>

                    </div>

                    <span className="customer-payment-status-live">
                        OPERATIONAL
                    </span>

                </div>


                {/* =================================================
                    SUMMARY
                ================================================= */}

                <div className="customer-payment-stats">

                    <div className="customer-payment-stat-card">

                        <div className="customer-payment-stat-icon purple">

                            <CreditCard
                                size={22}
                            />

                        </div>

                        <div>

                            <span>
                                Total Payments
                            </span>

                            <strong>
                                {totalPayments}
                            </strong>

                        </div>

                    </div>


                    <div className="customer-payment-stat-card">

                        <div className="customer-payment-stat-icon blue">
                            ₹
                        </div>

                        <div>

                            <span>
                                Total Volume
                            </span>

                            <strong>

                                ₹
                                {totalVolume.toLocaleString(
                                    "en-IN"
                                )}

                            </strong>

                        </div>

                    </div>


                    <div className="customer-payment-stat-card">

                        <div className="customer-payment-stat-icon green">
                            ✓
                        </div>

                        <div>

                            <span>
                                Successful
                            </span>

                            <strong>
                                {successfulPayments}
                            </strong>

                        </div>

                    </div>


                    <div className="customer-payment-stat-card">

                        <div className="customer-payment-stat-icon orange">
                            ◷
                        </div>

                        <div>

                            <span>
                                Pending
                            </span>

                            <strong>
                                {pendingPayments}
                            </strong>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    DIRECTORY
                ================================================= */}

                <div className="customer-payments-panel">

                    <div className="customer-payments-panel-header">

                        <div>

                            <span>
                                PAYMENT DIRECTORY
                            </span>

                            <h2>
                                My payment transactions
                            </h2>

                        </div>

                        <strong>
                            {
                                filteredPayments.length
                            } payments
                        </strong>

                    </div>


                    {/* SEARCH */}

                    <div className="customer-payment-toolbar">

                        <div className="customer-payment-search">

                            <Search
                                size={18}
                            />

                            <input
                                type="text"
                                placeholder="Search payment ID, type, account or status..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>


                    {/* ERROR */}

                    {error && (

                        <div className="customer-payment-error">

                            <strong>
                                Payment Service unavailable
                            </strong>

                            <span>
                                {error}
                            </span>

                            <button
                                onClick={
                                    loadPayments
                                }
                            >
                                Retry
                            </button>

                        </div>

                    )}


                    {/* LOADING */}

                    {loading ? (

                        <div className="customer-payment-loading">

                            <div className="customer-payment-spinner"></div>

                            <span>
                                Loading your payments...
                            </span>

                        </div>

                    ) : (

                        <div className="customer-payments-table-wrapper">

                            <table className="customer-payments-table">

                                <thead>

                                <tr>

                                    <th>
                                        PAYMENT ID
                                    </th>

                                    <th>
                                        ACCOUNT ID
                                    </th>

                                    <th>
                                        PAYMENT TYPE
                                    </th>

                                    <th>
                                        AMOUNT
                                    </th>

                                    <th>
                                        STATUS
                                    </th>

                                    <th>
                                        ACTION
                                    </th>

                                </tr>

                                </thead>


                                <tbody>

                                {filteredPayments.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="customer-empty-payments"
                                        >

                                            <CreditCard
                                                size={42}
                                            />

                                            <strong>
                                                No payments found
                                            </strong>

                                            <span>
                                                    Your payment transactions
                                                    will appear here.
                                                </span>

                                        </td>

                                    </tr>

                                ) : (

                                    filteredPayments.map(
                                        (
                                            payment,
                                            index
                                        ) => {

                                            const id =
                                                payment.id ||
                                                payment.paymentId ||
                                                index;

                                            const status =
                                                getStatus(
                                                    payment
                                                );

                                            const amount =
                                                getAmount(
                                                    payment
                                                );

                                            return (

                                                <tr
                                                    key={id}
                                                >

                                                    <td>

                                                        <strong>

                                                            {
                                                                payment.paymentId ||
                                                                `PAY-${payment.id || index + 1}`
                                                            }

                                                        </strong>

                                                    </td>


                                                    <td>

                                                        {
                                                            payment.accountId ||
                                                            "-"
                                                        }

                                                    </td>


                                                    <td>

                                                            <span className="customer-payment-type">

                                                                {
                                                                    payment.paymentType ||
                                                                    payment.type ||
                                                                    "Bank Transfer"
                                                                }

                                                            </span>

                                                    </td>


                                                    <td>

                                                        <strong className="customer-payment-amount">

                                                            ₹
                                                            {amount.toLocaleString(
                                                                "en-IN"
                                                            )}

                                                        </strong>

                                                    </td>


                                                    <td>

                                                            <span
                                                                className={`customer-payment-status ${status.toLowerCase()}`}
                                                            >

                                                                {status}

                                                            </span>

                                                    </td>


                                                    <td>

                                                        <button
                                                            type="button"
                                                            className="customer-payment-view-button"
                                                            onClick={() =>
                                                                viewPayment(
                                                                    payment
                                                                )
                                                            }
                                                        >

                                                            <Eye
                                                                size={16}
                                                            />

                                                            View

                                                        </button>

                                                    </td>

                                                </tr>

                                            );

                                        }
                                    )

                                )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>


                {/* =================================================
                    PAYMENT DETAILS MODAL
                ================================================= */}

                {showDetails &&
                    selectedPayment && (

                        <div className="customer-payment-modal-overlay">

                            <div className="customer-payment-modal">

                                <div className="customer-payment-modal-header">

                                    <div>

                                        <span>
                                            PAYMENT DETAILS
                                        </span>

                                        <h2>
                                            {
                                                selectedPayment.paymentId ||
                                                "Payment"
                                            }
                                        </h2>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={
                                            closeDetails
                                        }
                                    >

                                        <X
                                            size={20}
                                        />

                                    </button>

                                </div>


                                <div className="customer-payment-details">

                                    <div>

                                        <span>
                                            Payment ID
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.paymentId ||
                                                selectedPayment.id ||
                                                "-"
                                            }
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Customer ID
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.customerId ||
                                                "-"
                                            }
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Account ID
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.accountId ||
                                                "-"
                                            }
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Payment Type
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.paymentType ||
                                                selectedPayment.type ||
                                                "-"
                                            }
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Amount
                                        </span>

                                        <strong>

                                            ₹
                                            {getAmount(
                                                selectedPayment
                                            ).toLocaleString(
                                                "en-IN"
                                            )}

                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Status
                                        </span>

                                        <strong>
                                            {getStatus(
                                                selectedPayment
                                            )}
                                        </strong>

                                    </div>

                                </div>


                                <div className="customer-payment-modal-footer">

                                    <button
                                        type="button"
                                        onClick={
                                            closeDetails
                                        }
                                    >
                                        Close
                                    </button>

                                </div>

                            </div>

                        </div>

                    )}


                {/* =================================================
                    NEW PAYMENT MODAL
                ================================================= */}

                {showNewPayment && (

                    <div className="customer-payment-modal-overlay">

                        <div className="customer-payment-modal customer-new-payment-modal">

                            <div className="customer-payment-modal-header">

                                <div>

                                    <span>
                                        PAYMENT SERVICE
                                    </span>

                                    <h2>
                                        New Payment
                                    </h2>

                                </div>

                                <button
                                    type="button"
                                    onClick={
                                        closeNewPayment
                                    }
                                >

                                    <X
                                        size={20}
                                    />

                                </button>

                            </div>


                            <form
                                onSubmit={
                                    handleCreatePayment
                                }
                            >

                                <div
                                    className="customer-payment-details"
                                >

                                    {/* ACCOUNT ID */}

                                    <div>

                                        <label>
                                            Account ID
                                        </label>

                                        <input
                                            type="text"
                                            name="accountId"
                                            value={
                                                paymentForm.accountId
                                            }
                                            onChange={
                                                handlePaymentChange
                                            }
                                            placeholder="Enter account ID"
                                            required
                                        />

                                    </div>


                                    {/* PAYMENT TYPE */}

                                    <div>

                                        <label>
                                            Payment Type
                                        </label>

                                        <select
                                            name="paymentType"
                                            value={
                                                paymentForm.paymentType
                                            }
                                            onChange={
                                                handlePaymentChange
                                            }
                                        >

                                            <option value="BANK_TRANSFER">
                                                Bank Transfer
                                            </option>

                                            <option value="UPI">
                                                UPI
                                            </option>

                                            <option value="BILL_PAYMENT">
                                                Bill Payment
                                            </option>

                                            <option value="EMI_PAYMENT">
                                                EMI Payment
                                            </option>

                                        </select>

                                    </div>


                                    {/* AMOUNT */}

                                    <div>

                                        <label>
                                            Amount
                                        </label>

                                        <input
                                            type="number"
                                            name="amount"
                                            value={
                                                paymentForm.amount
                                            }
                                            onChange={
                                                handlePaymentChange
                                            }
                                            placeholder="Enter amount"
                                            min="1"
                                            step="0.01"
                                            required
                                        />

                                    </div>


                                    {/* DESCRIPTION */}

                                    <div>

                                        <label>
                                            Description
                                        </label>

                                        <input
                                            type="text"
                                            name="description"
                                            value={
                                                paymentForm.description
                                            }
                                            onChange={
                                                handlePaymentChange
                                            }
                                            placeholder="Payment description"
                                        />

                                    </div>

                                </div>


                                {paymentCreateError && (

                                    <div
                                        className="customer-payment-error"
                                        style={{
                                            margin:
                                                "0 24px 16px",
                                        }}
                                    >

                                        <strong>
                                            Unable to create payment
                                        </strong>

                                        <span>
                                            {
                                                paymentCreateError
                                            }
                                        </span>

                                    </div>

                                )}


                                <div className="customer-payment-modal-footer">

                                    <button
                                        type="button"
                                        onClick={
                                            closeNewPayment
                                        }
                                        disabled={
                                            creatingPayment
                                        }
                                    >
                                        Cancel
                                    </button>


                                    <button
                                        type="submit"
                                        disabled={
                                            creatingPayment
                                        }
                                        className="customer-new-payment-submit"
                                    >

                                        {creatingPayment
                                            ? "Creating..."
                                            : "Create Payment"}

                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

            </div>

        </CustomerLayout>

    );

}

export default CustomerPayments;
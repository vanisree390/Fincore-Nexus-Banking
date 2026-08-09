import { useEffect, useState } from "react";
import axios from "axios";

import {
    ArrowLeftRight,
    RefreshCw,
    Search,
    Eye,
    X,
    Plus,
} from "lucide-react";

import CustomerLayout from "../../components/layout/CustomerLayout";

import "./CustomerTransactions.css";

const API_URL =
    "http://localhost:8080/api/transactions";

function CustomerTransactions() {

    const [transactions, setTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] =
        useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [selectedTransaction, setSelectedTransaction] =
        useState(null);

    const [showDetails, setShowDetails] = useState(false);

    const [showNewTransaction, setShowNewTransaction] =
        useState(false);


    // =====================================================
    // GET LOGGED-IN USER
    // =====================================================

    const getLoggedInUser = () => {

        try {

            return JSON.parse(
                localStorage.getItem("user") ||
                localStorage.getItem("fincore_user") ||
                "null"
            );

        } catch (error) {

            console.error(
                "Unable to read logged-in user:",
                error
            );

            return null;
        }
    };


    // =====================================================
    // GET CUSTOMER ID
    // =====================================================

    const getCustomerId = () => {

        const user = getLoggedInUser();

        if (!user) {
            return null;
        }

        return (
            user.customerId ||
            user.customerNumber ||
            user.id
        );
    };


    // =====================================================
    // LOAD TRANSACTIONS
    // =====================================================

    const loadTransactions = async () => {

        try {

            setLoading(true);
            setError("");

            const customerId = getCustomerId();

            console.log(
                "Logged-in customer ID:",
                customerId
            );

            if (!customerId) {

                setError(
                    "Customer ID is missing from the logged-in user."
                );

                setTransactions([]);

                return;
            }


            const response =
                await axios.get(API_URL);


            console.log(
                "Transaction Service response:",
                response.data
            );


            const data =
                Array.isArray(response.data)
                    ? response.data
                    : response.data?.content ||
                    response.data?.transactions ||
                    [];


            // =================================================
            // FILTER CUSTOMER TRANSACTIONS
            // =================================================

            const customerTransactions =
                data.filter(
                    (transaction) => {

                        const transactionCustomerId =
                            transaction.customerId;

                        const transactionAccountCustomerId =
                            transaction.account?.customerId;


                        return (
                            String(
                                transactionCustomerId
                            ) === String(customerId)
                            ||
                            String(
                                transactionAccountCustomerId
                            ) === String(customerId)
                        );
                    }
                );


            console.log(
                "Customer transactions:",
                customerTransactions
            );


            setTransactions(
                customerTransactions
            );

        } catch (error) {

            console.error(
                "Customer transaction error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to load transactions. Make sure Transaction Service and API Gateway are running."
            );


        } finally {

            setLoading(false);

        }

    };


    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {

        loadTransactions();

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

            setFilteredTransactions(
                transactions
            );

            return;
        }


        const result =
            transactions.filter(
                (transaction) => {

                    return [

                        transaction.id,

                        transaction.transactionId,

                        transaction.accountId,

                        transaction.transactionType,

                        transaction.type,

                        transaction.status,

                        transaction.amount,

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
                        );

                }
            );


        setFilteredTransactions(
            result
        );

    }, [transactions, search]);


    // =====================================================
    // STATUS
    // =====================================================

    const getStatus = (transaction) => {

        return String(
            transaction.status ||
            transaction.transactionStatus ||
            "PENDING"
        ).toUpperCase();

    };


    // =====================================================
    // TRANSACTION TYPE
    // =====================================================

    const getTransactionType = (
        transaction
    ) => {

        return (
            transaction.transactionType ||
            transaction.type ||
            "TRANSFER"
        );

    };


    // =====================================================
    // AMOUNT
    // =====================================================

    const getAmount = (
        transaction
    ) => {

        return Number(
            transaction.amount ||
            transaction.transactionAmount ||
            0
        );

    };


    // =====================================================
    // TRANSACTION ID
    // =====================================================

    const getTransactionId = (
        transaction,
        index
    ) => {

        return (
            transaction.transactionId ||
            transaction.id ||
            `TXN-${index + 1}`
        );

    };


    // =====================================================
    // ACCOUNT ID
    // =====================================================

    const getAccountId = (
        transaction
    ) => {

        return (
            transaction.accountId ||
            transaction.account?.id ||
            transaction.account?.accountId ||
            "-"
        );

    };


    // =====================================================
    // STATISTICS
    // =====================================================

    const totalTransactions =
        transactions.length;


    const completedTransactions =
        transactions.filter(
            (transaction) =>
                getStatus(transaction) ===
                "COMPLETED"
        ).length;


    const pendingTransactions =
        transactions.filter(
            (transaction) =>
                getStatus(transaction) ===
                "PENDING"
        ).length;


    const totalVolume =
        transactions.reduce(
            (total, transaction) =>
                total +
                getAmount(transaction),
            0
        );


    // =====================================================
    // VIEW DETAILS
    // =====================================================

    const viewTransaction = (
        transaction
    ) => {

        setSelectedTransaction(
            transaction
        );

        setShowDetails(true);

    };


    // =====================================================
    // CLOSE DETAILS
    // =====================================================

    const closeDetails = () => {

        setSelectedTransaction(null);

        setShowDetails(false);

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <CustomerLayout>

            <div className="customer-transactions-page">


                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="customer-transactions-header">

                    <div>

                        <span className="customer-transactions-eyebrow">
                            FINCORE NEXUS / CUSTOMER
                        </span>

                        <h1>
                            My Transactions
                        </h1>

                        <p>
                            View and monitor your
                            banking transactions.
                        </p>

                    </div>


                    {/* HEADER BUTTONS */}

                    <div className="customer-transactions-header-actions">

                        {/* NEW TRANSACTION */}

                        <button
                            type="button"
                            className="customer-new-transaction-button"
                            onClick={() =>
                                setShowNewTransaction(true)
                            }
                        >

                            <Plus
                                size={17}
                            />

                            New Transaction

                        </button>


                        {/* REFRESH */}

                        <button
                            type="button"
                            className="customer-transactions-refresh"
                            onClick={
                                loadTransactions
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
                    SUMMARY
                ================================================= */}

                <div className="customer-transaction-summary">


                    {/* TOTAL */}

                    <div className="customer-transaction-summary-card">

                        <div className="transaction-summary-icon purple">

                            <ArrowLeftRight
                                size={22}
                            />

                        </div>

                        <div>

                            <span>
                                Total Transactions
                            </span>

                            <strong>
                                {totalTransactions}
                            </strong>

                            <small>
                                All your transactions
                            </small>

                        </div>

                    </div>


                    {/* COMPLETED */}

                    <div className="customer-transaction-summary-card">

                        <div className="transaction-summary-icon green">

                            ✓

                        </div>

                        <div>

                            <span>
                                Completed
                            </span>

                            <strong>
                                {completedTransactions}
                            </strong>

                            <small>
                                Successfully processed
                            </small>

                        </div>

                    </div>


                    {/* PENDING */}

                    <div className="customer-transaction-summary-card">

                        <div className="transaction-summary-icon orange">

                            ◷

                        </div>

                        <div>

                            <span>
                                Pending
                            </span>

                            <strong>
                                {pendingTransactions}
                            </strong>

                            <small>
                                Awaiting processing
                            </small>

                        </div>

                    </div>


                    {/* VOLUME */}

                    <div className="customer-transaction-summary-card">

                        <div className="transaction-summary-icon blue">

                            ₹

                        </div>

                        <div>

                            <span>
                                Transaction Volume
                            </span>

                            <strong>
                                ₹
                                {totalVolume.toLocaleString(
                                    "en-IN"
                                )}
                            </strong>

                            <small>
                                Total transaction value
                            </small>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    TRANSACTION DIRECTORY
                ================================================= */}

                <div className="customer-transactions-panel">


                    {/* PANEL HEADER */}

                    <div className="customer-transactions-panel-header">

                        <div>

                            <span>
                                TRANSACTION DIRECTORY
                            </span>

                            <h2>
                                Your transactions
                            </h2>

                        </div>

                        <span>

                            {
                                filteredTransactions.length
                            }{" "}

                            transactions

                        </span>

                    </div>


                    {/* =================================================
                        SEARCH
                    ================================================= */}

                    <div className="customer-transaction-toolbar">

                        <div className="customer-transaction-search">

                            <Search
                                size={18}
                            />

                            <input
                                type="text"
                                placeholder="Search transaction, account, type or status..."
                                value={
                                    search
                                }
                                onChange={(
                                    e
                                ) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>


                    {/* =================================================
                        ERROR
                    ================================================= */}

                    {error && (

                        <div className="customer-transaction-error">

                            <div>

                                <strong>
                                    Transaction Service unavailable
                                </strong>

                                <p>
                                    {error}
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={
                                    loadTransactions
                                }
                            >

                                <RefreshCw
                                    size={16}
                                />

                                Retry

                            </button>

                        </div>

                    )}


                    {/* =================================================
                        LOADING
                    ================================================= */}

                    {loading ? (

                        <div className="customer-transaction-loading">

                            <div className="customer-transaction-spinner"></div>

                            <span>
                                Loading your
                                transactions...
                            </span>

                        </div>

                    ) : filteredTransactions.length === 0 ? (


                        /* =================================================
                            EMPTY
                        ================================================= */

                        <div className="customer-transaction-empty">

                            <ArrowLeftRight
                                size={45}
                            />

                            <h3>
                                No transactions found
                            </h3>

                            <p>
                                Your banking transactions
                                will appear here once
                                they are recorded.
                            </p>

                            <button
                                type="button"
                                onClick={
                                    loadTransactions
                                }
                            >

                                <RefreshCw
                                    size={16}
                                />

                                Refresh

                            </button>

                        </div>


                    ) : (


                        /* =================================================
                            TABLE
                        ================================================= */

                        <div className="customer-transactions-table-wrapper">

                            <table className="customer-transactions-table">

                                <thead>

                                <tr>

                                    <th>
                                        TRANSACTION ID
                                    </th>

                                    <th>
                                        ACCOUNT ID
                                    </th>

                                    <th>
                                        TYPE
                                    </th>

                                    <th>
                                        AMOUNT
                                    </th>

                                    <th>
                                        STATUS
                                    </th>

                                    <th>
                                        ACTIONS
                                    </th>

                                </tr>

                                </thead>


                                <tbody>

                                {filteredTransactions.map(
                                    (
                                        transaction,
                                        index
                                    ) => {

                                        const status =
                                            getStatus(
                                                transaction
                                            );


                                        const type =
                                            getTransactionType(
                                                transaction
                                            );


                                        const amount =
                                            getAmount(
                                                transaction
                                            );


                                        const transactionId =
                                            getTransactionId(
                                                transaction,
                                                index
                                            );


                                        const accountId =
                                            getAccountId(
                                                transaction
                                            );


                                        return (

                                            <tr
                                                key={
                                                    transaction.id ||
                                                    transaction.transactionId ||
                                                    `transaction-${index}`
                                                }
                                            >


                                                {/* TRANSACTION ID */}

                                                <td>

                                                    <strong className="customer-transaction-id">

                                                        {
                                                            transactionId
                                                        }

                                                    </strong>

                                                </td>


                                                {/* ACCOUNT */}

                                                <td>

                                                    <strong>
                                                        {
                                                            accountId
                                                        }
                                                    </strong>

                                                </td>


                                                {/* TYPE */}

                                                <td>

                                                        <span className="customer-transaction-type">

                                                            {type}

                                                        </span>

                                                </td>


                                                {/* AMOUNT */}

                                                <td>

                                                    <strong className="customer-transaction-amount">

                                                        ₹
                                                        {amount.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                minimumFractionDigits: 2,
                                                            }
                                                        )}

                                                    </strong>

                                                </td>


                                                {/* STATUS */}

                                                <td>

                                                        <span
                                                            className={`customer-transaction-status ${status.toLowerCase()}`}
                                                        >

                                                            <span></span>

                                                            {
                                                                status
                                                            }

                                                        </span>

                                                </td>


                                                {/* ACTION */}

                                                <td>

                                                    <button
                                                        type="button"
                                                        className="customer-transaction-view-button"
                                                        title="View Transaction"
                                                        onClick={() =>
                                                            viewTransaction(
                                                                transaction
                                                            )
                                                        }
                                                    >

                                                        <Eye
                                                            size={16}
                                                        />

                                                    </button>

                                                </td>

                                            </tr>

                                        );

                                    }
                                )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>


                {/* =================================================
                    NEW TRANSACTION MODAL
                ================================================= */}

                {showNewTransaction && (

                    <div className="customer-transaction-modal-overlay">

                        <div className="customer-transaction-modal">


                            {/* MODAL HEADER */}

                            <div className="customer-transaction-modal-header">

                                <div>

                                    <span>
                                        NEW TRANSACTION
                                    </span>

                                    <h2>
                                        Create Transaction
                                    </h2>

                                </div>


                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowNewTransaction(
                                            false
                                        )
                                    }
                                >

                                    <X
                                        size={20}
                                    />

                                </button>

                            </div>


                            {/* MODAL CONTENT */}

                            <div className="customer-transaction-details">


                                <div>

                                    <span>
                                        Customer ID
                                    </span>

                                    <strong>
                                        {
                                            getCustomerId() ||
                                            "-"
                                        }
                                    </strong>

                                </div>


                                <div>

                                    <span>
                                        Transaction Type
                                    </span>

                                    <strong>
                                        Bank Transfer
                                    </strong>

                                </div>


                                <div>

                                    <span>
                                        Status
                                    </span>

                                    <strong>
                                        PENDING
                                    </strong>

                                </div>


                                <div>

                                    <span>
                                        Information
                                    </span>

                                    <strong>
                                        Transaction creation form
                                        can be connected to the
                                        Transaction Service API.
                                    </strong>

                                </div>

                            </div>


                            {/* MODAL FOOTER */}

                            <div className="customer-transaction-modal-footer">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowNewTransaction(
                                            false
                                        )
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>

                )}


                {/* =================================================
                    TRANSACTION DETAILS MODAL
                ================================================= */}

                {showDetails &&
                    selectedTransaction && (

                        <div className="customer-transaction-modal-overlay">

                            <div className="customer-transaction-modal">


                                {/* MODAL HEADER */}

                                <div className="customer-transaction-modal-header">

                                    <div>

                                        <span>
                                            TRANSACTION DETAILS
                                        </span>

                                        <h2>

                                            {
                                                selectedTransaction.transactionId ||
                                                selectedTransaction.id ||
                                                "Transaction"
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


                                {/* DETAILS */}

                                <div className="customer-transaction-details">


                                    <div>

                                        <span>
                                            Transaction ID
                                        </span>

                                        <strong>

                                            {
                                                selectedTransaction.transactionId ||
                                                selectedTransaction.id ||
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
                                                selectedTransaction.customerId ||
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
                                                getAccountId(
                                                    selectedTransaction
                                                )
                                            }

                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Transaction Type
                                        </span>

                                        <strong>

                                            {
                                                getTransactionType(
                                                    selectedTransaction
                                                )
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
                                                selectedTransaction
                                            ).toLocaleString(
                                                "en-IN",
                                                {
                                                    minimumFractionDigits: 2,
                                                }
                                            )}

                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Status
                                        </span>

                                        <strong>

                                            {
                                                getStatus(
                                                    selectedTransaction
                                                )
                                            }

                                        </strong>

                                    </div>


                                </div>


                                {/* FOOTER */}

                                <div className="customer-transaction-modal-footer">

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

            </div>

        </CustomerLayout>

    );
}

export default CustomerTransactions;
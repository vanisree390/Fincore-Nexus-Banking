import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { paymentApi } from "../services/api";
import "./Payments.css";

function Payments() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPayments();
    }, []);

    const loadPayments = async () => {
        try {
            const response = await paymentApi.getAll();

            setPayments(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );
        } catch (error) {
            console.error("Payment service error:", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatus = (payment) =>
        payment.status ||
        payment.paymentStatus ||
        "PENDING";

    return (
        <div className="app-layout">

            <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="main-area">

                <Navbar
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="dashboard payments-page">

                    <div className="page-heading">

                        <div>
                            <span className="eyebrow">
                                PAYMENT SERVICE
                            </span>

                            <h1>Payments</h1>

                            <p>
                                Monitor payment processing and
                                payment operations across FinCore Nexus.
                            </p>
                        </div>

                        <button className="primary-btn">
                            + Create Payment
                        </button>

                    </div>


                    {/* SUMMARY */}

                    <div className="payment-summary-grid">

                        <div className="payment-summary-card">

                            <div className="payment-summary-icon purple">
                                ₹
                            </div>

                            <div>
                                <span>Total Payments</span>

                                <strong>
                                    {payments.length}
                                </strong>

                                <small>
                                    All payment records
                                </small>
                            </div>

                        </div>


                        <div className="payment-summary-card">

                            <div className="payment-summary-icon green">
                                ✓
                            </div>

                            <div>
                                <span>Successful</span>

                                <strong>
                                    {
                                        payments.filter(
                                            (payment) =>
                                                getStatus(payment)
                                                    .toLowerCase() ===
                                                "completed" ||
                                                getStatus(payment)
                                                    .toLowerCase() ===
                                                "success" ||
                                                getStatus(payment)
                                                    .toLowerCase() ===
                                                "successful"
                                        ).length
                                    }
                                </strong>

                                <small>
                                    Successfully processed
                                </small>
                            </div>

                        </div>


                        <div className="payment-summary-card">

                            <div className="payment-summary-icon orange">
                                ◷
                            </div>

                            <div>
                                <span>Pending</span>

                                <strong>
                                    {
                                        payments.filter(
                                            (payment) =>
                                                getStatus(payment)
                                                    .toLowerCase() ===
                                                "pending"
                                        ).length
                                    }
                                </strong>

                                <small>
                                    Awaiting processing
                                </small>
                            </div>

                        </div>


                        <div className="payment-summary-card">

                            <div className="payment-summary-icon blue">
                                ↗
                            </div>

                            <div>
                                <span>Total Volume</span>

                                <strong>
                                    ₹
                                    {payments
                                        .reduce(
                                            (total, payment) =>
                                                total +
                                                Number(
                                                    payment.amount ||
                                                    payment.paymentAmount ||
                                                    0
                                                ),
                                            0
                                        )
                                        .toLocaleString(
                                            "en-IN"
                                        )}
                                </strong>

                                <small>
                                    Payment transaction value
                                </small>
                            </div>

                        </div>

                    </div>


                    {/* TABLE */}

                    <div className="table-card">

                        <div className="table-header">

                            <div>
                                <h3>
                                    Payment Directory
                                </h3>

                                <span>
                                    {payments.length} payment records
                                </span>
                            </div>

                            <button
                                className="primary-btn secondary-btn"
                                onClick={loadPayments}
                            >
                                Refresh
                            </button>

                        </div>


                        {loading ? (

                            <div className="empty-state">
                                Loading payments...
                            </div>

                        ) : payments.length === 0 ? (

                            <div className="empty-state">
                                No payments found.
                            </div>

                        ) : (

                            <div className="table-wrapper">

                                <table>

                                    <thead>

                                    <tr>
                                        <th>ID</th>
                                        <th>Payment ID</th>
                                        <th>Customer ID</th>
                                        <th>Account ID</th>
                                        <th>Payment Type</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>

                                    </thead>


                                    <tbody>

                                    {payments.map(
                                        (payment, index) => {

                                            const status =
                                                getStatus(payment);

                                            return (

                                                <tr
                                                    key={
                                                        payment.id ||
                                                        payment.paymentId ||
                                                        index
                                                    }
                                                >

                                                    <td>
                                                        #
                                                        {
                                                            payment.id ||
                                                            index + 1
                                                        }
                                                    </td>


                                                    <td>

                                                        <strong>
                                                            {
                                                                payment.paymentId ||
                                                                payment.id ||
                                                                "N/A"
                                                            }
                                                        </strong>

                                                    </td>


                                                    <td>
                                                        {
                                                            payment.customerId ||
                                                            "N/A"
                                                        }
                                                    </td>


                                                    <td>
                                                        {
                                                            payment.accountId ||
                                                            "N/A"
                                                        }
                                                    </td>


                                                    <td>
                                                        {
                                                            payment.paymentType ||
                                                            payment.type ||
                                                            "Bank Transfer"
                                                        }
                                                    </td>


                                                    <td className="payment-amount">

                                                        ₹{" "}

                                                        {Number(
                                                            payment.amount ||
                                                            payment.paymentAmount ||
                                                            0
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )}

                                                    </td>


                                                    <td>

                                                        <span
                                                            className={`payment-status ${
                                                                status
                                                                    .toLowerCase()
                                                                    .replace(
                                                                        /\s+/g,
                                                                        "-"
                                                                    )
                                                            }`}
                                                        >
                                                            {status}
                                                        </span>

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

                </main>

            </div>

        </div>
    );
}

export default Payments;
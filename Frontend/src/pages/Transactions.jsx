import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { transactionApi } from "../services/api";
import "./Transactions.css";

function Transactions() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTransactions();
    }, []);

    const loadTransactions = async () => {
        try {
            const response = await transactionApi.getAll();

            setTransactions(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );
        } catch (error) {
            console.error("Transaction service error:", error);
        } finally {
            setLoading(false);
        }
    };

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

                <main className="dashboard">

                    <div className="page-heading">

                        <div>
                            <span className="eyebrow">
                                TRANSACTION SERVICE
                            </span>

                            <h1>Transactions</h1>

                            <p>
                                Monitor and manage banking transactions
                                across the platform.
                            </p>
                        </div>

                    </div>

                    <div className="transaction-summary-grid">

                        <div className="transaction-summary-card">
                            <span>Total Transactions</span>
                            <strong>{transactions.length}</strong>
                            <small>All recorded transactions</small>
                        </div>

                        <div className="transaction-summary-card">
                            <span>Completed</span>
                            <strong>
                                {
                                    transactions.filter(
                                        (transaction) =>
                                            transaction.status === "COMPLETED" ||
                                            transaction.status === "Completed"
                                    ).length
                                }
                            </strong>
                            <small>Successfully processed</small>
                        </div>

                        <div className="transaction-summary-card">
                            <span>Pending</span>
                            <strong>
                                {
                                    transactions.filter(
                                        (transaction) =>
                                            transaction.status === "PENDING" ||
                                            transaction.status === "Pending"
                                    ).length
                                }
                            </strong>
                            <small>Awaiting processing</small>
                        </div>

                        <div className="transaction-summary-card">
                            <span>Transaction Volume</span>
                            <strong>
                                ₹
                                {transactions
                                    .reduce(
                                        (total, transaction) =>
                                            total +
                                            Number(
                                                transaction.amount || 0
                                            ),
                                        0
                                    )
                                    .toLocaleString("en-IN")}
                            </strong>
                            <small>Current transaction value</small>
                        </div>

                    </div>

                    <div className="table-card">

                        <div className="table-header">

                            <div>
                                <h3>Transaction Directory</h3>

                                <span>
                                    {transactions.length} transactions
                                </span>
                            </div>

                            <button
                                className="primary-btn"
                                onClick={loadTransactions}
                            >
                                Refresh
                            </button>

                        </div>

                        {loading ? (

                            <div className="empty-state">
                                Loading transactions...
                            </div>

                        ) : transactions.length === 0 ? (

                            <div className="empty-state">
                                No transactions found.
                            </div>

                        ) : (

                            <div className="table-wrapper">

                                <table>

                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Transaction ID</th>
                                        <th>Account ID</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                    </thead>

                                    <tbody>

                                    {transactions.map(
                                        (transaction, index) => {

                                            const status =
                                                transaction.status ||
                                                "PENDING";

                                            return (
                                                <tr
                                                    key={
                                                        transaction.id ||
                                                        index
                                                    }
                                                >

                                                    <td>
                                                        #
                                                        {
                                                            transaction.id ||
                                                            index + 1
                                                        }
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {
                                                                transaction.transactionId ||
                                                                transaction.id ||
                                                                "N/A"
                                                            }
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        {
                                                            transaction.accountId ||
                                                            "N/A"
                                                        }
                                                    </td>

                                                    <td>
                                                        {
                                                            transaction.transactionType ||
                                                            transaction.type ||
                                                            "Transfer"
                                                        }
                                                    </td>

                                                    <td className="transaction-amount">
                                                        ₹{" "}
                                                        {Number(
                                                            transaction.amount ||
                                                            0
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`transaction-badge ${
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

export default Transactions;
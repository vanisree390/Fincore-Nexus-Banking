import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    ShieldCheck,
    UserRound,
    Eye,
    EyeOff,
    ArrowRight,
} from "lucide-react";

import axios from "axios";

import { saveUser } from "../utils/auth";

import "./Auth.css";


// =====================================================
// CUSTOMER SERVICE API
// =====================================================

const CUSTOMER_API =
    "http://localhost:8080/api/customers";


function Login() {

    const navigate = useNavigate();


    // =====================================================
    // STATE
    // =====================================================

    const [role, setRole] =
        useState("CUSTOMER");

    const [showPassword, setShowPassword] =
        useState(false);

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [error, setError] =
        useState("");

    const [loading, setLoading] =
        useState(false);


    // =====================================================
    // LOGIN
    // =====================================================

    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);


        try {

            // =================================================
            // ADMIN LOGIN
            // =================================================

            if (role === "ADMIN") {

                const adminEmail =
                    "admin@fincore.com";

                const adminPassword =
                    "admin123";


                // =============================================
                // CHECK ADMIN CREDENTIALS
                // =============================================

                if (
                    email
                        .trim()
                        .toLowerCase() !==
                    adminEmail ||

                    password !==
                    adminPassword
                ) {

                    setError(
                        "Invalid admin email or password."
                    );

                    setLoading(false);

                    return;
                }


                // =============================================
                // CREATE ADMIN USER
                // =============================================

                const adminUser = {

                    id: "ADMIN-001",

                    customerId: null,

                    customerNumber: null,

                    firstName: "FinCore",

                    lastName: "Admin",

                    name: "FinCore Admin",

                    email: adminEmail,

                    password: adminPassword,

                    role: "ADMIN",

                    status: "ACTIVE",

                    createdAt:
                        new Date().toISOString(),

                };


                console.log(
                    "ADMIN LOGIN SUCCESS:",
                    adminUser
                );


                // =============================================
                // SAVE ADMIN THROUGH AUTH UTILITY
                // =============================================

                saveUser(adminUser);


                // =============================================
                // ALSO SAVE ADMIN SEPARATELY
                // =============================================

                localStorage.setItem(
                    "admin",
                    JSON.stringify(adminUser)
                );


                localStorage.setItem(
                    "fincore_admin",
                    JSON.stringify(adminUser)
                );


                // =============================================
                // VERIFY
                // =============================================

                console.log(
                    "Saved admin user:",
                    JSON.parse(
                        localStorage.getItem("user")
                    )
                );


                // =============================================
                // ADMIN DASHBOARD
                // =============================================

                navigate(
                    "/dashboard",
                    {
                        replace: true,
                    }
                );


                return;
            }


            // =================================================
            // CUSTOMER LOGIN
            // =================================================

            const users =
                JSON.parse(
                    localStorage.getItem(
                        "fincore_users"
                    ) || "[]"
                );


            // =================================================
            // FIND CUSTOMER LOGIN USER
            // =================================================

            const user =
                users.find(
                    (item) =>

                        String(
                            item.email || ""
                        )
                            .toLowerCase()
                            .trim() ===
                        email
                            .toLowerCase()
                            .trim()

                        &&

                        item.password ===
                        password

                        &&

                        String(
                            item.role || ""
                        )
                            .toUpperCase() ===
                        "CUSTOMER"
                );


            // =================================================
            // INVALID CUSTOMER LOGIN
            // =================================================

            if (!user) {

                setError(
                    "Invalid email, password or account type."
                );

                setLoading(false);

                return;
            }


            // =================================================
            // GET CUSTOMER FROM CUSTOMER SERVICE
            // =================================================

            console.log(
                "Looking for customer:",
                email
            );


            const response =
                await axios.get(
                    CUSTOMER_API
                );


            console.log(
                "Customer Service response:",
                response.data
            );


            // =================================================
            // NORMALIZE CUSTOMER RESPONSE
            // =================================================

            const customers =
                Array.isArray(
                    response.data
                )

                    ? response.data

                    : response.data?.content ||
                    response.data?.customers ||
                    [];


            // =================================================
            // FIND CUSTOMER BY EMAIL
            // =================================================

            const customer =
                customers.find(
                    (item) =>

                        String(
                            item.email || ""
                        )
                            .toLowerCase()
                            .trim() ===
                        email
                            .toLowerCase()
                            .trim()
                );


            console.log(
                "Matched customer:",
                customer
            );


            // =================================================
            // CUSTOMER NOT FOUND
            // =================================================

            if (!customer) {

                setError(
                    "Customer profile was not found in Customer Service."
                );

                setLoading(false);

                return;
            }


            // =================================================
            // CUSTOMER ID CHECK
            // =================================================

            if (!customer.id) {

                setError(
                    "Customer profile exists, but Customer ID is missing."
                );

                setLoading(false);

                return;
            }


            // =================================================
            // REAL CUSTOMER ID
            // =================================================

            const customerId =
                customer.id;


            console.log(
                "REAL CUSTOMER ID:",
                customerId
            );


            // =================================================
            // CREATE COMPLETE CUSTOMER USER
            // =================================================

            const loggedInCustomer = {

                // Existing login data
                ...user,


                // Role
                role: "CUSTOMER",


                // Customer Service database ID
                customerId:
                customer.id,

                id:
                customer.id,


                // Customer Number
                customerNumber:
                    customer.customerNumber ||
                    "",


                // Personal Information
                firstName:
                    customer.firstName ||
                    "",

                lastName:
                    customer.lastName ||
                    "",

                name:
                    `${customer.firstName || ""} ${
                        customer.lastName || ""
                    }`.trim(),


                // Contact
                email:
                    customer.email ||
                    user.email,

                phone:
                    customer.phone ||
                    "",


                // Address
                address:
                    customer.address ||
                    "",

                city:
                    customer.city ||
                    "",

                state:
                    customer.state ||
                    "",

                postalCode:
                    customer.postalCode ||
                    "",


                // Status
                status:
                    customer.status ||
                    "ACTIVE",


                // Dates
                createdAt:
                    customer.createdAt ||
                    null,

                updatedAt:
                    customer.updatedAt ||
                    null,

            };


            console.log(
                "FINAL LOGGED-IN CUSTOMER:",
                loggedInCustomer
            );


            // =================================================
            // SAVE USER
            // =================================================

            saveUser(
                loggedInCustomer
            );


            // =================================================
            // SAVE CUSTOMER SEPARATELY
            // =================================================

            localStorage.setItem(
                "customer",
                JSON.stringify(
                    customer
                )
            );


            localStorage.setItem(
                "fincore_customer",
                JSON.stringify(
                    customer
                )
            );


            // =================================================
            // VERIFY SAVED USER
            // =================================================

            console.log(
                "Saved user:",
                JSON.parse(
                    localStorage.getItem(
                        "user"
                    )
                )
            );


            console.log(
                "Saved customer ID:",
                JSON.parse(
                    localStorage.getItem(
                        "user"
                    )
                )?.customerId
            );


            // =================================================
            // CUSTOMER DASHBOARD
            // =================================================

            navigate(
                "/customer-dashboard",
                {
                    replace: true,
                }
            );

        } catch (err) {

            console.error(
                "Login error:",
                err
            );


            // =================================================
            // SERVER ERROR
            // =================================================

            if (err.response) {

                setError(

                    err.response.data?.message ||

                    err.response.data?.error ||

                    `Server returned ${err.response.status}.`

                );

            }

                // =================================================
                // CONNECTION ERROR
            // =================================================

            else {

                setError(
                    "Unable to connect to Customer Service. Make sure API Gateway and Customer Service are running."
                );

            }

        } finally {

            setLoading(false);

        }

    };


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="auth-page">

            <div className="auth-container">


                {/* =================================================
                    BRAND
                ================================================= */}

                <div className="auth-brand">

                    <div className="auth-logo">
                        FN
                    </div>


                    <h1>

                        FinCore

                        <span>
                            NEXUS
                        </span>

                    </h1>


                    <p>
                        Enterprise Digital Banking Platform
                    </p>


                    {/* SECURE ACCESS */}

                    <div className="auth-feature">

                        <ShieldCheck
                            size={20}
                        />

                        <div>

                            <strong>
                                Secure access
                            </strong>

                            <span>
                                Sign in according to
                                your banking role.
                            </span>

                        </div>

                    </div>


                    {/* DIGITAL BANKING */}

                    <div className="auth-feature">

                        <UserRound
                            size={20}
                        />

                        <div>

                            <strong>
                                Digital banking
                            </strong>

                            <span>
                                Manage your banking
                                activities from one place.
                            </span>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    LOGIN CARD
                ================================================= */}

                <div className="auth-card">


                    {/* HEADING */}

                    <div className="auth-heading">

                        <span>
                            FINCORE NEXUS
                        </span>

                        <h2>
                            Welcome back
                        </h2>

                        <p>
                            Login to continue to your
                            banking dashboard.
                        </p>

                    </div>


                    {/* =================================================
                        ROLE LABEL
                    ================================================= */}

                    <label>
                        Login as
                    </label>


                    {/* =================================================
                        ROLE SELECTION
                    ================================================= */}

                    <div className="role-selection">


                        {/* CUSTOMER */}

                        <button
                            type="button"

                            className={
                                role ===
                                "CUSTOMER"

                                    ? "role-card selected"

                                    : "role-card"
                            }

                            onClick={() => {

                                setRole(
                                    "CUSTOMER"
                                );

                                setError("");

                            }}

                        >

                            <UserRound
                                size={22}
                            />

                            <div>

                                <strong>
                                    Customer
                                </strong>

                                <span>
                                    My banking
                                </span>

                            </div>

                        </button>


                        {/* ADMIN */}

                        <button
                            type="button"

                            className={
                                role ===
                                "ADMIN"

                                    ? "role-card selected"

                                    : "role-card"
                            }

                            onClick={() => {

                                setRole(
                                    "ADMIN"
                                );

                                setError("");

                            }}

                        >

                            <ShieldCheck
                                size={22}
                            />

                            <div>

                                <strong>
                                    Admin
                                </strong>

                                <span>
                                    Management
                                </span>

                            </div>

                        </button>

                    </div>


                    {/* =================================================
                        LOGIN FORM
                    ================================================= */}

                    <form
                        onSubmit={
                            handleLogin
                        }
                    >


                        {/* EMAIL */}

                        <label>
                            Email Address
                        </label>

                        <input
                            type="email"

                            placeholder={
                                role === "ADMIN"
                                    ? "admin@fincore.com"
                                    : "Enter your email"
                            }

                            value={
                                email
                            }

                            onChange={(e) =>
                                setEmail(
                                    e.target.value
                                )
                            }

                            required
                        />


                        {/* PASSWORD */}

                        <label>
                            Password
                        </label>


                        <div className="password-box">

                            <input

                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }

                                placeholder="Enter your password"

                                value={
                                    password
                                }

                                onChange={(e) =>
                                    setPassword(
                                        e.target.value
                                    )
                                }

                                required

                            />


                            <button
                                type="button"

                                onClick={() =>
                                    setShowPassword(
                                        !showPassword
                                    )
                                }

                            >

                                {showPassword ? (

                                    <EyeOff
                                        size={18}
                                    />

                                ) : (

                                    <Eye
                                        size={18}
                                    />

                                )}

                            </button>

                        </div>


                        {/* =================================================
                            ADMIN DEMO INFORMATION
                        ================================================= */}

                        {role === "ADMIN" && (

                            <div
                                style={{
                                    marginTop: "10px",
                                    padding: "10px 12px",
                                    borderRadius: "8px",
                                    background:
                                        "#f5f3ff",
                                    color:
                                        "#4c1d95",
                                    fontSize: "13px",
                                    lineHeight: "1.5",
                                }}
                            >

                                <strong>
                                    Admin demo login:
                                </strong>

                                <br />

                                admin@fincore.com

                                <br />

                                admin123

                            </div>

                        )}


                        {/* =================================================
                            ERROR
                        ================================================= */}

                        {error && (

                            <div
                                className="auth-error"
                            >
                                {error}
                            </div>

                        )}


                        {/* =================================================
                            LOGIN BUTTON
                        ================================================= */}

                        <button

                            type="submit"

                            className="auth-submit"

                            disabled={
                                loading
                            }

                        >

                            {loading

                                ? "Logging in..."

                                : `Login as ${
                                    role === "ADMIN"
                                        ? "Admin"
                                        : "Customer"
                                }`
                            }


                            {!loading && (

                                <ArrowRight
                                    size={18}
                                />

                            )}

                        </button>

                    </form>


                    {/* =================================================
                        REGISTER
                    ================================================= */}

                    <p
                        className="auth-switch"
                    >

                        Don't have an account?

                        <Link
                            to="/register"
                        >
                            Register
                        </Link>

                    </p>

                </div>

            </div>

        </div>

    );

}


export default Login;
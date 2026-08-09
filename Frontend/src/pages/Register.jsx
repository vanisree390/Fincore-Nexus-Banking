
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import {
    ShieldCheck,
    UserRound,
    Eye,
    EyeOff,
    ArrowRight,
} from "lucide-react";

import { saveUser } from "../utils/auth";

import "./Auth.css";

const CUSTOMER_API = "http://localhost:8080/api/customers";

function Register() {

    const navigate = useNavigate();

    const [role, setRole] = useState("CUSTOMER");
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        postalCode: "",
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);


    // =====================================================
    // HANDLE INPUT
    // =====================================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    // =====================================================
    // REGISTER
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");


        // =================================================
        // VALIDATION
        // =================================================

        if (
            !form.firstName.trim() ||
            !form.lastName.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.address.trim() ||
            !form.city.trim() ||
            !form.state.trim() ||
            !form.postalCode.trim() ||
            !form.password ||
            !form.confirmPassword
        ) {

            setError("Please fill all required fields.");
            return;
        }


        if (form.password.length < 6) {

            setError(
                "Password must contain at least 6 characters."
            );

            return;
        }


        if (form.password !== form.confirmPassword) {

            setError("Passwords do not match.");
            return;
        }


        if (!/^[0-9]{10,15}$/.test(form.phone.trim())) {

            setError(
                "Phone number must contain 10 to 15 digits."
            );

            return;
        }


        setLoading(true);


        try {

            // =================================================
            // ADMIN REGISTRATION
            // =================================================

            if (role === "ADMIN") {

                const users = JSON.parse(
                    localStorage.getItem("fincore_users") || "[]"
                );


                const emailExists = users.some(
                    (user) =>
                        String(user.email).toLowerCase() ===
                        form.email.trim().toLowerCase()
                );


                if (emailExists) {

                    setError(
                        "An account with this email already exists."
                    );

                    setLoading(false);

                    return;
                }


                const adminUser = {

                    id: Date.now(),

                    name:
                        `${form.firstName.trim()} ${form.lastName.trim()}`,

                    firstName:
                        form.firstName.trim(),

                    lastName:
                        form.lastName.trim(),

                    email:
                        form.email.trim(),

                    password:
                        form.password,

                    role:
                        "ADMIN",
                };


                users.push(adminUser);


                localStorage.setItem(
                    "fincore_users",
                    JSON.stringify(users)
                );


                // Also use the common auth storage
                saveUser(adminUser);


                setSuccess(
                    "Admin registration successful! Redirecting to login..."
                );


                setTimeout(() => {

                    navigate("/login");

                }, 1500);


                return;
            }


            // =================================================
            // CUSTOMER REGISTRATION
            // =================================================

            const customerRequest = {

                firstName:
                    form.firstName.trim(),

                lastName:
                    form.lastName.trim(),

                email:
                    form.email.trim(),

                phone:
                    form.phone.trim(),

                address:
                    form.address.trim(),

                city:
                    form.city.trim(),

                state:
                    form.state.trim(),

                postalCode:
                    form.postalCode.trim(),
            };


            console.log(
                "Creating customer:",
                customerRequest
            );


            // =================================================
            // CREATE CUSTOMER IN CUSTOMER SERVICE
            // =================================================

            const response = await axios.post(
                CUSTOMER_API,
                customerRequest,
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );


            const customer = response.data;


            console.log(
                "Customer created:",
                customer
            );


            // =================================================
            // IMPORTANT
            // CUSTOMER SERVICE CREATED THE CUSTOMER
            // =================================================

            if (!customer || !customer.id) {

                throw new Error(
                    "Customer Service did not return a customer ID."
                );
            }


            // =================================================
            // CHECK EXISTING LOCAL USER
            // =================================================

            const users = JSON.parse(
                localStorage.getItem("fincore_users") || "[]"
            );


            const alreadyExists = users.some(
                (user) =>
                    String(user.email).toLowerCase() ===
                    form.email.trim().toLowerCase()
            );


            if (alreadyExists) {

                setError(
                    "An account with this email already exists."
                );

                setLoading(false);

                return;
            }


            // =================================================
            // CREATE FRONTEND LOGIN USER
            // =================================================

            const customerUser = {

                // Basic information
                id:
                    customer.id,

                name:
                    `${customer.firstName} ${customer.lastName}`,

                firstName:
                    customer.firstName,

                lastName:
                    customer.lastName,

                email:
                    customer.email,

                phone:
                    customer.phone,

                address:
                    customer.address,

                city:
                    customer.city,

                state:
                    customer.state,

                postalCode:
                    customer.postalCode,


                // Login password
                password:
                    form.password,


                // Role
                role:
                    "CUSTOMER",


                // =================================================
                // VERY IMPORTANT CUSTOMER SERVICE LINK
                // =================================================

                customerId:
                    customer.id,

                customerNumber:
                    customer.customerNumber,


                // Keep complete Customer Service object
                customerProfile:
                    customer,
            };


            console.log(
                "Saving login user:",
                customerUser
            );


            // =================================================
            // SAVE TO fincore_users
            // =================================================

            users.push(customerUser);

            localStorage.setItem(
                "fincore_users",
                JSON.stringify(users)
            );


            // =================================================
            // SAVE CURRENT CUSTOMER PROFILE
            // =================================================

            localStorage.setItem(
                "fincore_customer",
                JSON.stringify(customer)
            );


            // =================================================
            // SAVE USING auth.js
            // =================================================

            saveUser(customerUser);


            // =================================================
            // VERIFY WHAT WAS SAVED
            // =================================================

            const savedUser =
                JSON.parse(
                    localStorage.getItem("user") || "null"
                );


            console.log(
                "FINAL SAVED USER:",
                savedUser
            );


            // =================================================
            // SUCCESS
            // =================================================

            setSuccess(
                `Customer created successfully! Customer ID: ${customer.customerNumber}. Redirecting to login...`
            );


            setTimeout(() => {

                navigate("/login");

            }, 1800);


        } catch (err) {

            console.error(
                "Customer registration error:",
                err
            );


            if (err.response) {

                const backendData =
                    err.response.data;


                if (
                    typeof backendData === "object" &&
                    backendData !== null
                ) {

                    if (backendData.errors) {

                        const validationErrors =
                            Object.entries(
                                backendData.errors
                            )
                                .map(
                                    ([field, message]) =>
                                        `${field}: ${message}`
                                )
                                .join(", ");


                        setError(
                            validationErrors ||
                            "Customer validation failed."
                        );

                    } else {

                        setError(
                            backendData.message ||
                            backendData.error ||
                            "Customer creation failed."
                        );
                    }

                } else {

                    setError(
                        backendData ||
                        "Customer creation failed."
                    );
                }

            } else {

                setError(
                    err.message ||
                    "Customer Service could not be reached."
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
                    LEFT BRAND
                ================================================= */}

                <div className="auth-brand">

                    <div className="auth-logo">
                        FN
                    </div>

                    <h1>
                        FinCore
                        <span>NEXUS</span>
                    </h1>

                    <p>
                        Enterprise Digital Banking Platform
                    </p>


                    <div className="auth-feature">

                        <ShieldCheck size={20} />

                        <div>

                            <strong>
                                Secure banking
                            </strong>

                            <span>
                                Role-based access for
                                customers and administrators.
                            </span>

                        </div>

                    </div>


                    <div className="auth-feature">

                        <UserRound size={20} />

                        <div>

                            <strong>
                                One platform
                            </strong>

                            <span>
                                Accounts, transactions,
                                loans and payments.
                            </span>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    REGISTER CARD
                ================================================= */}

                <div className="auth-card">

                    <div className="auth-heading">

                        <span>
                            CREATE ACCOUNT
                        </span>

                        <h2>
                            Register
                        </h2>

                        <p>
                            Create your FinCore Nexus account.
                        </p>

                    </div>


                    {/* ROLE */}

                    <label>
                        Account Type
                    </label>


                    <div className="role-selection">

                        <button
                            type="button"
                            className={
                                role === "CUSTOMER"
                                    ? "role-card selected"
                                    : "role-card"
                            }
                            onClick={() =>
                                setRole("CUSTOMER")
                            }
                        >

                            <UserRound size={22} />

                            <div>

                                <strong>
                                    Customer
                                </strong>

                                <span>
                                    Personal banking
                                </span>

                            </div>

                        </button>


                        <button
                            type="button"
                            className={
                                role === "ADMIN"
                                    ? "role-card selected"
                                    : "role-card"
                            }
                            onClick={() =>
                                setRole("ADMIN")
                            }
                        >

                            <ShieldCheck size={22} />

                            <div>

                                <strong>
                                    Admin
                                </strong>

                                <span>
                                    Banking management
                                </span>

                            </div>

                        </button>

                    </div>


                    {/* FORM */}

                    <form onSubmit={handleSubmit}>


                        {/* FIRST / LAST NAME */}

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "12px",
                            }}
                        >

                            <div>

                                <label>
                                    First Name
                                </label>

                                <input
                                    type="text"
                                    name="firstName"
                                    placeholder="First name"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div>

                                <label>
                                    Last Name
                                </label>

                                <input
                                    type="text"
                                    name="lastName"
                                    placeholder="Last name"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>


                        {/* EMAIL */}

                        <label>
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="customer@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />


                        {/* PHONE */}

                        <label>
                            Phone Number
                        </label>

                        <input
                            type="tel"
                            name="phone"
                            placeholder="9876543210"
                            value={form.phone}
                            onChange={handleChange}
                            maxLength={15}
                            required
                        />


                        {/* ADDRESS */}

                        <label>
                            Address
                        </label>

                        <textarea
                            name="address"
                            placeholder="Enter your street address"
                            value={form.address}
                            onChange={handleChange}
                            rows="3"
                            required
                            style={{
                                width: "100%",
                                boxSizing: "border-box",
                                resize: "vertical",
                                padding: "11px 12px",
                                border: "1px solid #d0d5dd",
                                borderRadius: "8px",
                                fontFamily: "inherit",
                                fontSize: "12px",
                            }}
                        />


                        {/* CITY / STATE */}

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "12px",
                            }}
                        >

                            <div>

                                <label>
                                    City
                                </label>

                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Hyderabad"
                                    value={form.city}
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div>

                                <label>
                                    State
                                </label>

                                <input
                                    type="text"
                                    name="state"
                                    placeholder="Andhra Pradesh"
                                    value={form.state}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>


                        {/* POSTAL CODE */}

                        <label>
                            Postal Code
                        </label>

                        <input
                            type="text"
                            name="postalCode"
                            placeholder="515411"
                            value={form.postalCode}
                            onChange={handleChange}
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
                                name="password"
                                placeholder="Create a password"
                                value={form.password}
                                onChange={handleChange}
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
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}

                            </button>

                        </div>


                        {/* CONFIRM PASSWORD */}

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            required
                        />


                        {/* ERROR */}

                        {error && (

                            <div className="auth-error">
                                {error}
                            </div>

                        )}


                        {/* SUCCESS */}

                        {success && (

                            <div className="auth-success">
                                {success}
                            </div>

                        )}


                        {/* SUBMIT */}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >

                            {loading
                                ? "Creating account..."
                                : `Create ${
    role === "ADMIN"
        ? "Admin"
        : "Customer"
} Account`
                            }

                            {!loading && (
                                <ArrowRight size={18} />
                            )}

                        </button>

                    </form>


                    {/* LOGIN */}

                    <p className="auth-switch">

                        Already have an account?

                        <Link to="/login">
                            Login
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;

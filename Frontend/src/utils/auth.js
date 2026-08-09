// =====================================================
// AUTH UTILITIES
// =====================================================


// =====================================================
// SAVE USER
// =====================================================

export const saveUser = (user) => {

    localStorage.setItem(
        "user",
        JSON.stringify(user)
    );

};


// =====================================================
// GET USER
// =====================================================

export const getUser = () => {

    try {

        const savedUser =
            localStorage.getItem("user");

        if (!savedUser) {
            return null;
        }

        return JSON.parse(savedUser);

    } catch (error) {

        console.error(
            "Error reading logged-in user:",
            error
        );

        return null;
    }

};


// =====================================================
// CHECK LOGIN
// =====================================================

export const isLoggedIn = () => {

    const user =
        localStorage.getItem("user");

    return !!user;

};


// =====================================================
// GET ROLE
// =====================================================

export const getUserRole = () => {

    const user = getUser();

    return String(
        user?.role || ""
    ).toUpperCase();

};


// =====================================================
// LOGOUT
// =====================================================

export const logout = () => {

    console.log(
        "Logging out current user..."
    );


    // Remove current logged-in user
    localStorage.removeItem(
        "user"
    );


    // Remove customer session information
    localStorage.removeItem(
        "customer"
    );

    localStorage.removeItem(
        "fincore_customer"
    );

    localStorage.removeItem(
        "fincore_user"
    );


    console.log(
        "Logout completed."
    );

};


// =====================================================
// CLEAR AUTH
// =====================================================

export const clearAuth = () => {

    localStorage.removeItem(
        "user"
    );

    localStorage.removeItem(
        "customer"
    );

    localStorage.removeItem(
        "fincore_customer"
    );

    localStorage.removeItem(
        "fincore_user"
    );

};
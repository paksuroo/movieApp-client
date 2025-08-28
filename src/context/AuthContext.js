import React, { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [loggedIn, setLoggedIn] = useState(false);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        if (savedToken) {
            try {
                const decoded = jwtDecode(savedToken);
                setToken(savedToken);
                setUser(decoded);
                setIsAdmin(decoded.isAdmin || false);
                setLoggedIn(true);
            } catch (err) {
                console.error("Invalid token", err);
            }
        }
        setLoading(false);
    }, []);

    const login = (newToken, userData) => {
        localStorage.setItem("token", newToken);
        if (userData) {
            localStorage.setItem("user", JSON.stringify(userData));
            setUser(userData);
            setIsAdmin(userData.isAdmin || false);
        } else {
            try {
                const decoded = jwtDecode(newToken);
                setUser(decoded);
                setIsAdmin(decoded.isAdmin || false);
            } catch (err) {
                console.error("Invalid token on login", err);
            }
        }
        setToken(newToken);
        setLoggedIn(true);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
        setIsAdmin(false);
        setLoggedIn(false);
    };

    return (
        <AuthContext.Provider
            value={{ loggedIn, login, logout, token, user, isAdmin, loading }}
        >
            {children}
        </AuthContext.Provider>
    );
};

import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch(
                "https://movieapp-api-lms1.onrender.com/users/login",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                const errorMessage =
                    data.message || data.error || data.msg || "Login failed";
                Swal.fire("Error", errorMessage, "error");
                return;
            }

            const token =
                data.token ||
                data.access ||
                data.data?.token ||
                data.user?.token;
            const user = data.user || data.data?.user || {};

            const isAdmin = user.isAdmin || user.admin || data.isAdmin || false;

            login(token, { ...user, isAdmin });

            Swal.fire("Success", "Logged in Successfully", "success");
            navigate("/movies");
        } catch (err) {
            console.error("Login error:", err);
            Swal.fire("Error", "Network error or server unavailable", "error");
        }
    };

    return (
        <div className="container mt-4">
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <input
                        type="email"
                        placeholder="Email"
                        className="form-control"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="mb-3">
                    <input
                        type="password"
                        placeholder="Password"
                        className="form-control"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button type="submit" className="btn btn-primary">
                    Login
                </button>
            </form>
        </div>
    );
}

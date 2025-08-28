import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Movies from "./pages/Movies";
import AdminDashboard from "./pages/AdminDashboard";
import MovieDetails from "./pages/MovieDetails";
import { AuthContext } from "./context/AuthContext";

function AdminRoute({ children }) {
    const { isAdmin, loading } = useContext(AuthContext);

    if (loading) {
        return <p>Loading...</p>;
    }

    return isAdmin ? children : <Navigate to="/movies" />;
}

function App() {
    return (
        <>
            <Navbar />
            <div className="container mt-4">
                <Routes>
                    <Route path="/" element={<Movies />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/movies" element={<Movies />} />
                    <Route path="/movies/:id" element={<MovieDetails />} />
                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <AdminDashboard />
                            </AdminRoute>
                        }
                    />
                </Routes>
            </div>
        </>
    );
}

export default App;

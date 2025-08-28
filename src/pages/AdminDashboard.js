import React, {
    useEffect,
    useState,
    useContext,
    useMemo,
    useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { AuthContext } from "../context/AuthContext";

// ✅ Utility function outside component so it doesn't trigger dependency warnings
const parseMoviesPayload = async (res, navigate) => {
    let data;
    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        const msg =
            (data && (data.message || data.error)) ||
            `${res.status} ${res.statusText}`;
        if (res.status === 401 || res.status === 403) {
            Swal.fire("Unauthorized", "Please login as an admin.", "error");
            navigate("/login");
        } else {
            Swal.fire("Error", msg, "error");
        }
        throw new Error(msg);
    }

    return Array.isArray(data) ? data : data?.movies || [];
};

export default function AdminDashboard() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [newMovie, setNewMovie] = useState({
        title: "",
        director: "",
        year: "",
        genre: "",
        description: "",
    });
    const [editingMovie, setEditingMovie] = useState(null);

    const { isAdmin, token } = useContext(AuthContext);
    const navigate = useNavigate();

    const API_BASE = "https://movieapp-api-lms1.onrender.com";

    const authHeaders = useMemo(
        () => ({
            Authorization: `Bearer ${token}`,
        }),
        [token]
    );

    // 🚨 Block non-admins right away
    useEffect(() => {
        if (isAdmin === false) {
            Swal.fire("Access Denied", "Admin access required", "error");
            navigate("/movies");
        }
    }, [isAdmin, navigate]);

    // ✅ Fetch movies (with headers)
    const fetchMovies = useCallback(async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE}/movies/getMovies`, {
                headers: { ...authHeaders },
            });
            const list = await parseMoviesPayload(res, navigate);
            setMovies(list);
        } catch (err) {
            console.error("Fetch movies failed:", err);
        } finally {
            setLoading(false);
        }
    }, [API_BASE, authHeaders, navigate]);

    // ✅ Run fetchMovies when admin logs in
    useEffect(() => {
        if (isAdmin) fetchMovies();
    }, [isAdmin, fetchMovies]);

    const handleAddMovie = async (e) => {
        e.preventDefault();

        const yearInt = parseInt(newMovie.year, 10);
        if (
            !newMovie.title.trim() ||
            !newMovie.director.trim() ||
            isNaN(yearInt) ||
            `${yearInt}`.length !== 4
        ) {
            Swal.fire(
                "Error",
                "Please provide Title, Director, and a 4-digit Year.",
                "error"
            );
            return;
        }

        try {
            setSaving(true);
            const res = await fetch(`${API_BASE}/movies/addMovie`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...authHeaders,
                },
                body: JSON.stringify({
                    ...newMovie,
                    year: yearInt,
                }),
            });

            let data;
            try {
                data = await res.json();
            } catch {
                data = null;
            }

            if (!res.ok) {
                Swal.fire(
                    "Error",
                    (data && (data.message || data.error)) ||
                        "Failed to add movie",
                    "error"
                );
                return;
            }

            Swal.fire("Success", "Movie added successfully!", "success");
            setNewMovie({
                title: "",
                director: "",
                year: "",
                genre: "",
                description: "",
            });
            fetchMovies();
        } catch (err) {
            console.error("Error adding movie:", err);
            Swal.fire("Error", "Failed to add movie", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateMovie = async (movieId) => {
        const yearInt = parseInt(editingMovie.year, 10);
        if (
            !editingMovie.title.trim() ||
            !editingMovie.director.trim() ||
            isNaN(yearInt) ||
            `${yearInt}`.length !== 4
        ) {
            Swal.fire(
                "Error",
                "Please provide Title, Director, and a 4-digit Year.",
                "error"
            );
            return;
        }

        try {
            setSaving(true);
            const res = await fetch(
                `${API_BASE}/movies/updateMovie/${movieId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        ...authHeaders,
                    },
                    body: JSON.stringify({
                        ...editingMovie,
                        year: yearInt,
                    }),
                }
            );

            let data;
            try {
                data = await res.json();
            } catch {
                data = null;
            }

            if (!res.ok) {
                Swal.fire(
                    "Error",
                    (data && (data.message || data.error)) ||
                        "Failed to update movie",
                    "error"
                );
                return;
            }

            Swal.fire("Success", "Movie updated successfully!", "success");
            setEditingMovie(null);
            fetchMovies();
        } catch (err) {
            console.error("Error updating movie:", err);
            Swal.fire("Error", "Failed to update movie", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteMovie = async (movieId) => {
        const confirmed = await Swal.fire({
            title: "Are you sure?",
            text: "This movie will be permanently deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });

        if (!confirmed.isConfirmed) return;

        try {
            setSaving(true);
            const res = await fetch(
                `${API_BASE}/movies/deleteMovie/${movieId}`,
                {
                    method: "DELETE",
                    headers: {
                        ...authHeaders,
                    },
                }
            );

            let data;
            try {
                data = await res.json();
            } catch {
                data = null;
            }

            if (!res.ok) {
                throw new Error(
                    (data && (data.message || data.error)) ||
                        "Failed to delete movie"
                );
            }

            Swal.fire("Deleted!", "Movie has been deleted.", "success");
            setMovies((prev) => prev.filter((m) => m._id !== movieId));
        } catch (err) {
            console.error("Error deleting movie:", err);
            Swal.fire(
                "Error",
                err.message || "Failed to delete movie",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    if (isAdmin === false) {
        return <div className="container mt-4">Loading...</div>;
    }

    return (
        <div className="container mt-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="mb-0">Admin Dashboard</h2>
                {saving && <span className="badge bg-secondary">Saving…</span>}
            </div>

            <div className="card mb-4">
                <div className="card-header">
                    <h4 className="mb-0">Add New Movie</h4>
                </div>
                <div className="card-body">
                    <form onSubmit={handleAddMovie}>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <input
                                    type="text"
                                    placeholder="Title *"
                                    className="form-control"
                                    value={newMovie.title}
                                    onChange={(e) =>
                                        setNewMovie({
                                            ...newMovie,
                                            title: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="col-md-6 mb-3">
                                <input
                                    type="text"
                                    placeholder="Director *"
                                    className="form-control"
                                    value={newMovie.director}
                                    onChange={(e) =>
                                        setNewMovie({
                                            ...newMovie,
                                            director: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-4 mb-3">
                                <input
                                    type="number"
                                    placeholder="Year (e.g., 2012) *"
                                    className="form-control"
                                    value={newMovie.year}
                                    onChange={(e) =>
                                        setNewMovie({
                                            ...newMovie,
                                            year: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="col-md-4 mb-3">
                                <input
                                    type="text"
                                    placeholder="Genre"
                                    className="form-control"
                                    value={newMovie.genre}
                                    onChange={(e) =>
                                        setNewMovie({
                                            ...newMovie,
                                            genre: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="col-md-4 mb-3">
                                <button
                                    id="addMovie"
                                    type="submit"
                                    className="btn btn-success w-100"
                                    disabled={saving}
                                >
                                    Add Movie
                                </button>
                            </div>
                        </div>

                        <div className="mb-3">
                            <textarea
                                placeholder="Description"
                                className="form-control"
                                rows="3"
                                value={newMovie.description}
                                onChange={(e) =>
                                    setNewMovie({
                                        ...newMovie,
                                        description: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </form>
                </div>
            </div>

            <div className="card">
                <div className="card-header d-flex align-items-center justify-content-between">
                    <h4 className="mb-0">All Movies</h4>
                    <small className="text-muted">
                        {loading ? "Loading…" : `${movies.length} total`}
                    </small>
                </div>

                <div className="card-body">
                    {loading ? (
                        <p className="text-center my-3">Fetching movies…</p>
                    ) : movies.length === 0 ? (
                        <p className="text-center my-3">No movies found</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-striped align-middle">
                                <thead>
                                    <tr>
                                        <th style={{ minWidth: 180 }}>Title</th>
                                        <th style={{ minWidth: 160 }}>
                                            Director
                                        </th>
                                        <th style={{ width: 90 }}>Year</th>
                                        <th style={{ minWidth: 140 }}>Genre</th>
                                        <th style={{ minWidth: 220 }}>
                                            Description
                                        </th>
                                        <th style={{ width: 200 }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {movies.map((movie) => {
                                        const isEditing =
                                            editingMovie?._id === movie._id;
                                        return (
                                            <tr key={movie._id}>
                                                <td>
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            value={
                                                                editingMovie.title
                                                            }
                                                            onChange={(e) =>
                                                                setEditingMovie(
                                                                    {
                                                                        ...editingMovie,
                                                                        title: e
                                                                            .target
                                                                            .value,
                                                                    }
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        movie.title
                                                    )}
                                                </td>

                                                <td>
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            value={
                                                                editingMovie.director
                                                            }
                                                            onChange={(e) =>
                                                                setEditingMovie(
                                                                    {
                                                                        ...editingMovie,
                                                                        director:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    }
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        movie.director
                                                    )}
                                                </td>

                                                <td style={{ width: 90 }}>
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            className="form-control"
                                                            value={
                                                                editingMovie.year
                                                            }
                                                            onChange={(e) =>
                                                                setEditingMovie(
                                                                    {
                                                                        ...editingMovie,
                                                                        year: e
                                                                            .target
                                                                            .value,
                                                                    }
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        movie.year
                                                    )}
                                                </td>

                                                <td>
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            value={
                                                                editingMovie.genre ||
                                                                ""
                                                            }
                                                            onChange={(e) =>
                                                                setEditingMovie(
                                                                    {
                                                                        ...editingMovie,
                                                                        genre: e
                                                                            .target
                                                                            .value,
                                                                    }
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        movie.genre || "N/A"
                                                    )}
                                                </td>

                                                <td style={{ maxWidth: 300 }}>
                                                    {isEditing ? (
                                                        <textarea
                                                            className="form-control"
                                                            rows={2}
                                                            value={
                                                                editingMovie.description ||
                                                                ""
                                                            }
                                                            onChange={(e) =>
                                                                setEditingMovie(
                                                                    {
                                                                        ...editingMovie,
                                                                        description:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    }
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        <span
                                                            title={
                                                                movie.description ||
                                                                ""
                                                            }
                                                            style={{
                                                                display:
                                                                    "inline-block",
                                                                maxWidth: 300,
                                                                overflow:
                                                                    "hidden",
                                                                textOverflow:
                                                                    "ellipsis",
                                                                whiteSpace:
                                                                    "nowrap",
                                                                verticalAlign:
                                                                    "bottom",
                                                            }}
                                                        >
                                                            {movie.description ||
                                                                "—"}
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    {isEditing ? (
                                                        <>
                                                            <button
                                                                className="btn btn-success btn-sm me-2"
                                                                onClick={() =>
                                                                    handleUpdateMovie(
                                                                        movie._id
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                className="btn btn-secondary btn-sm"
                                                                onClick={() =>
                                                                    setEditingMovie(
                                                                        null
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                            >
                                                                Cancel
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                className="btn btn-warning btn-sm me-2"
                                                                onClick={() =>
                                                                    setEditingMovie(
                                                                        {
                                                                            ...movie,
                                                                        }
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                            >
                                                                Update
                                                            </button>
                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() =>
                                                                    handleDeleteMovie(
                                                                        movie._id
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                            >
                                                                Delete
                                                            </button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

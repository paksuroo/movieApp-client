import React, { useEffect, useState, useContext, useCallback } from "react";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { AuthContext } from "../context/AuthContext";

export default function MovieDetails() {
    const { id } = useParams();
    const { loggedIn, token } = useContext(AuthContext);
    const [movie, setMovie] = useState(null);
    const [commentText, setCommentText] = useState("");
    const API_BASE = "https://movieapp-api-lms1.onrender.com";

    const fetchMovie = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/movies/getMovie/${id}`);
            const data = await res.json();
            setMovie(data);
        } catch (err) {
            console.error("Error fetching movie:", err);
        }
    }, [id, API_BASE]);

    useEffect(() => {
        fetchMovie();
    }, [fetchMovie]);

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!loggedIn || !token) {
            Swal.fire(
                "Error",
                "Failed to add comment. Please check your login.",
                "error"
            );
            return;
        }

        if (!commentText.trim()) {
            Swal.fire("Warning", "Comment cannot be empty", "warning");
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/movies/addComment/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ comment: commentText }),
            });

            const data = await res.json();

            if (!res.ok) {
                Swal.fire(
                    "Error",
                    data.message || "Failed to add comment",
                    "error"
                );
                return;
            }

            Swal.fire("Success", "Comment added!", "success");

            await fetchMovie();
            setCommentText("");
        } catch (err) {
            console.error("Add comment error:", err);
            Swal.fire("Error", "Something went wrong", "error");
        }
    };

    if (!movie) return <p>Loading movie...</p>;

    return (
        <div className="container mt-4">
            <h2>{movie.title}</h2>
            <p>
                <strong>Director:</strong> {movie.director}
            </p>
            <p>
                <strong>Year:</strong> {movie.year}
            </p>
            <p>
                <strong>Genre:</strong> {movie.genre}
            </p>
            <p>{movie.description}</p>

            <hr />

            <h4>Comments</h4>
            {movie.comments && movie.comments.length > 0 ? (
                <ul className="list-group mb-3">
                    {movie.comments.map((c, idx) => (
                        <li key={idx} className="list-group-item">
                            {c.comment || c.text || c}
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No comments yet.</p>
            )}

            {loggedIn ? (
                <form onSubmit={handleAddComment}>
                    <div className="mb-3">
                        <textarea
                            className="form-control"
                            placeholder="Add a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={3}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">
                        Post Comment
                    </button>
                </form>
            ) : (
                <p>
                    <em>Login to post a comment.</em>
                </p>
            )}
        </div>
    );
}

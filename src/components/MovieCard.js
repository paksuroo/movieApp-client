import React from "react";
import { Link } from "react-router-dom";

export default function MovieCard({ movie }) {
    return (
        <div className="col-md-4 mb-4">
            <div className="card h-100 shadow-sm">
                <div className="card-body">
                    <h5 className="card-title">{movie.title}</h5>
                    <p className="card-text">
                        <strong>Director:</strong> {movie.director} <br />
                        <strong>Year:</strong> {movie.year} <br />
                        <strong>Genre:</strong> {movie.genre}
                    </p>
                    <Link
                        to={`/movies/${movie._id}`}
                        className="btn btn-primary"
                    >
                        View Movie
                    </Link>
                </div>
            </div>
        </div>
    );
}

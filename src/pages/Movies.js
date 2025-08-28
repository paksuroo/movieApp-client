import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Movies() {
    const [movies, setMovies] = useState([]);

    useEffect(() => {
        fetch("https://movieapp-api-lms1.onrender.com/movies/getMovies")
            .then((res) => res.json())
            .then((data) => {
                console.log("Fetched movies:", data);
                setMovies(Array.isArray(data) ? data : data.movies || []);
            })
            .catch((err) => {
                console.error("Error fetching movies:", err);
                setMovies([]);
            });
    }, []);

    if (!movies.length) {
        return <p className="text-center mt-4">No movies available</p>;
    }

    return (
        <div className="container mt-4">
            <h2>Movies</h2>
            <div className="row">
                {movies.map((movie) => (
                    <div key={movie._id} className="col-md-4 mb-3">
                        <div className="card">
                            <div className="card-body">
                                <h5 className="card-title">{movie.title}</h5>
                                <p className="card-text">
                                    Director: {movie.director}
                                </p>
                                <p className="card-text">Year: {movie.year}</p>
                                <Link
                                    to={`/movies/${movie._id}`}
                                    className="btn btn-primary"
                                >
                                    View Movie
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

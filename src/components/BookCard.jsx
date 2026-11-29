// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Modern Book Card Component
// ========================================================================

import { Link, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";

export default function BookCard({ book, onOpenDetails }) {
  const { savedBookIds, toggleSaveBook, borrowBook, setSelectedBook } = useLibrary();
  const navigate = useNavigate();

  const isSaved = savedBookIds.includes(book.id);
  const isAvailable = book.availableCopies > 0;

  const handleDetailsClick = () => {
    if (onOpenDetails) {
      onOpenDetails(book);
    } else {
      setSelectedBook(book);
    }
  };

  const handleReadOnline = (e) => {
    e.stopPropagation();
    navigate(`/reader/${book.id}`);
  };

  const handleSaveToggle = (e) => {
    e.stopPropagation();
    toggleSaveBook(book.id);
  };

  const handleBorrow = (e) => {
    e.stopPropagation();
    borrowBook(book.id);
  };

  return (
    <article className="book-card animate-scale-in" onClick={handleDetailsClick}>
      {/* Top Cover Visual Container */}
      <div className="book-cover-wrapper">
        <img
          src={book.coverImage}
          alt={`Cover of ${book.title}`}
          className="book-cover-img"
          loading="lazy"
        />

        {/* Floating Badges */}
        <div className="book-badges-overlay">
          {book.isDigital && (
            <span className="badge badge-teal" title="Digital E-Book Available">
              💻 E-Book
            </span>
          )}
          <span className="badge badge-lang" title={`Language: ${book.language}`}>
            {book.language}
          </span>
        </div>

        {/* Bookmark Action Button */}
        <button
          onClick={handleSaveToggle}
          className={`btn-save-bookmark ${isSaved ? "saved" : ""}`}
          title={isSaved ? "Remove from saved list" : "Save to my list"}
          aria-label="Save book"
        >
          {isSaved ? "❤️" : "🤍"}
        </button>

        {/* Availability Strip */}
        <div className={`availability-strip ${isAvailable ? "available" : "borrowed"}`}>
          <span className="status-dot" />
          <span>
            {isAvailable
              ? `${book.availableCopies} ${book.availableCopies === 1 ? "Copy" : "Copies"} on Shelf`
              : "All Copies Checked Out"}
          </span>
        </div>
      </div>

      {/* Card Body Content */}
      <div className="book-card-body">
        <div className="book-card-meta">
          <span className="book-category">{book.categoryName}</span>
          <span className="book-year">{book.year}</span>
        </div>

        <h3 className="book-title" title={book.title}>
          {book.title}
        </h3>

        <p className="book-author">By {book.author}</p>

        <div className="book-shelf-info">
          <span className="shelf-label">Call No:</span>
          <span className="shelf-number">{book.callNumber || "CAT-GWD"}</span>
        </div>

        {/* Bottom Actions */}
        <div className="book-card-actions">
          {book.isDigital ? (
            <button
              onClick={handleReadOnline}
              className="btn btn-sm btn-teal"
              title="Open Digital Reader"
            >
              📖 Read Online
            </button>
          ) : (
            <button
              onClick={handleBorrow}
              disabled={!isAvailable}
              className="btn btn-sm btn-secondary"
            >
              📥 Borrow Copy
            </button>
          )}

          <button
            onClick={handleDetailsClick}
            className="btn btn-sm btn-outline"
            title="View full synopsis and location"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

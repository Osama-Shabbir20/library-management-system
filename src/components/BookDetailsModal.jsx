// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Comprehensive Book Details Modal / Slide-over
// ========================================================================

import { useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";

export default function BookDetailsModal({ book, onClose }) {
  const { savedBookIds, toggleSaveBook, borrowBook, borrowedBooks } = useLibrary();
  const navigate = useNavigate();

  if (!book) return null;

  const isSaved = savedBookIds.includes(book.id);
  const isAvailable = book.availableCopies > 0;
  const hasBorrowed = borrowedBooks.some((b) => b.bookId === book.id && b.status === "active");

  const handleReadOnline = () => {
    onClose();
    navigate(`/reader/${book.id}`);
  };

  const handleBorrow = () => {
    borrowBook(book.id);
  };

  return (
    <div className="modal-backdrop animate-fade-in" onClick={onClose}>
      <div className="modal-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button onClick={onClose} className="modal-close-btn" aria-label="Close book details">
          ✕
        </button>

        <div className="modal-layout">
          {/* Left Column: Visual Cover & Status */}
          <div className="modal-sidebar-cover">
            <div className="large-cover-frame">
              <img
                src={book.coverImage}
                alt={book.title}
                className="large-cover-img"
              />
              {book.isDigital && (
                <div className="cover-digital-badge">
                  <span>💻 Full Digital OCR Available</span>
                </div>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="modal-cover-actions">
              {book.isDigital && (
                <button
                  onClick={handleReadOnline}
                  className="btn btn-teal btn-block"
                >
                  📖 Open Digital Reader
                </button>
              )}

              <button
                onClick={handleBorrow}
                disabled={!isAvailable || hasBorrowed}
                className={`btn btn-block ${hasBorrowed ? "btn-disabled" : isAvailable ? "btn-secondary" : "btn-disabled"}`}
              >
                {hasBorrowed
                  ? "✓ Currently On Your Card"
                  : isAvailable
                  ? "📥 Borrow Physical Copy"
                  : "🔒 All Copies Checked Out"}
              </button>

              <button
                onClick={() => toggleSaveBook(book.id)}
                className={`btn btn-outline btn-block ${isSaved ? "saved-active" : ""}`}
              >
                {isSaved ? "❤️ Saved in Reading List" : "🤍 Save to Reading List"}
              </button>
            </div>

            {/* Shelf & Call Number Card */}
            <div className="shelf-location-card">
              <span className="shelf-pin">📍 Physical Location</span>
              <h4 className="shelf-val">{book.shelfLocation || "General Stacks"}</h4>
              <p className="call-no">Classification: <strong>{book.callNumber || "CAT-GWD"}</strong></p>
              <div className="copies-indicator">
                <span className={`dot ${isAvailable ? "dot-green" : "dot-red"}`} />
                <span>{book.availableCopies} of {book.totalCopies || book.availableCopies + 2} copies available</span>
              </div>
            </div>
          </div>

          {/* Right Column: Exhaustive Metadata & Synopsis */}
          <div className="modal-details-content">
            <div className="modal-header-meta">
              <span className="badge badge-category">{book.categoryName}</span>
              <span className="badge badge-lang">{book.language}</span>
              <span className="badge badge-year">{book.year}</span>
            </div>

            <h2 className="modal-book-title">{book.title}</h2>
            {book.subtitle && <p className="modal-book-subtitle">{book.subtitle}</p>}

            <div className="modal-author-row">
              <span className="author-name">By <strong>{book.author}</strong></span>
              {book.authorUrdu && <span className="author-urdu">({book.authorUrdu})</span>}
            </div>

            {/* Structured Specifications Grid */}
            <div className="specs-grid">
              <div className="spec-item">
                <span className="spec-label">Publisher</span>
                <span className="spec-value">{book.publisher || "Sayad Hashmi Academy"}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Publication Year</span>
                <span className="spec-value">{book.year}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">ISBN</span>
                <span className="spec-value">{book.isbn || "978-969-904-000-0"}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Language</span>
                <span className="spec-value">{book.language}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Pages</span>
                <span className="spec-value">{book.pages || 320} Pages</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Format</span>
                <span className="spec-value">{book.format || "Hardbound & Digital"}</span>
              </div>
            </div>

            {/* Synopsis / Description */}
            <div className="modal-synopsis-section">
              <h3 className="section-title">Synopsis & Scholarly Summary</h3>
              <p className="synopsis-text">{book.description}</p>
            </div>

            {/* Table of Contents Excerpt */}
            {book.tableOfContents && book.tableOfContents.length > 0 && (
              <div className="modal-toc-section">
                <h3 className="section-title">Table of Contents Overview</h3>
                <ul className="toc-list">
                  {book.tableOfContents.map((chapter, idx) => (
                    <li key={idx} className="toc-item">
                      <span className="toc-index">{idx + 1}.</span>
                      <span className="toc-title">{chapter}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Digital Reader Callout */}
            {book.isDigital && (
              <div className="digital-banner-callout">
                <div className="callout-icon">✨</div>
                <div>
                  <h4>Interactive Digital Reader Included</h4>
                  <p>Read in high-definition with custom zoom, sepia night mode, and chapter bookmarks on any mobile or desktop screen.</p>
                </div>
                <button onClick={handleReadOnline} className="btn btn-teal btn-sm">
                  Launch Reader ↗
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

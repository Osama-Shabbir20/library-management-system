// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Interactive Digital Reader (E-Book & Manuscript Viewer)
// ========================================================================

import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";

export default function DigitalReader() {
  const { id } = useParams();
  const { books, updateReadingProgress, addBookmark, bookmarks, removeBookmark } = useLibrary();
  const navigate = useNavigate();

  // Find target book
  const book = books.find((b) => b.id === id) || books[0];

  // Reader UI States
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [fontSize, setFontSize] = useState("medium"); // 'small' | 'medium' | 'large'
  const [themeMode, setThemeMode] = useState("sepia"); // 'light' | 'sepia' | 'dark'
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("toc"); // 'toc' | 'bookmarks' | 'info'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState("");
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);

  const previewPages = book?.previewContent || [
    {
      pageNumber: 1,
      title: "Digital Archival Copy: Introduction",
      text: "This document is preserved digitally in the public archives of Syed Zahoor Shah Hashmi Digital Library, Gwadar. All rights for academic study and non-commercial scholarship are facilitated under public digital repository provisions.",
    },
    {
      pageNumber: 2,
      title: "Chapter 1: The Historical Overview",
      text: "Makran's strategic coastal geography has shaped ancient trade routes connecting the Indian Ocean to the Persian Gulf. The historic port of Gwadar served as a pivotal harbor for merchant dhows, scholars, and pilgrims across multiple centuries.",
    },
  ];

  const totalPages = previewPages.length;
  const currentContent = previewPages.find((p) => p.pageNumber === currentPage) || previewPages[0];

  // Update progress in context on page change
  useEffect(() => {
    if (book) {
      updateReadingProgress(book.id, currentPage, totalPages);
    }
  }, [currentPage, book, totalPages, updateReadingProgress]);

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        if (currentPage < totalPages) setCurrentPage((p) => p + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        if (currentPage > 1) setCurrentPage((p) => p - 1);
      } else if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, totalPages, isFullscreen]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const handleSaveBookmark = (e) => {
    e.preventDefault();
    addBookmark(book.id, book.title, currentPage, bookmarkNote);
    setBookmarkNote("");
    setShowBookmarkModal(false);
  };

  const currentBookBookmarks = bookmarks.filter((b) => b.bookId === book.id);
  const isPageBookmarked = currentBookBookmarks.some((b) => b.pageNumber === currentPage);

  return (
    <div className={`digital-reader-viewport theme-${themeMode} ${isFullscreen ? "is-fullscreen" : ""}`}>
      {/* ==============================================================
          TOP READER TOOLBAR
      ============================================================== */}
      <header className="reader-toolbar">
        <div className="toolbar-left">
          <Link to="/browse" className="btn-reader-back" title="Return to catalog">
            ← Exit Reader
          </Link>
          <div className="reader-book-identity">
            <h2 className="reader-title">{book.title}</h2>
            <span className="reader-chapter">{currentContent.title}</span>
          </div>
        </div>

        {/* Center Page Nav Controls */}
        <div className="toolbar-center">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="btn-page-nav"
            title="Previous Page (Left Arrow)"
          >
            ‹
          </button>

          <span className="page-counter">
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="btn-page-nav"
            title="Next Page (Right Arrow)"
          >
            ›
          </button>
        </div>

        {/* Right Tool Buttons */}
        <div className="toolbar-right">
          {/* Zoom Controls */}
          <div className="zoom-group">
            <button
              onClick={() => setZoomLevel((z) => Math.max(70, z - 15))}
              className="btn-tool"
              title="Zoom Out"
            >
              −
            </button>
            <span className="zoom-value">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(180, z + 15))}
              className="btn-tool"
              title="Zoom In"
            >
              +
            </button>
          </div>

          {/* Font Size Selector */}
          <div className="font-group">
            <button
              onClick={() => setFontSize("small")}
              className={`btn-font ${fontSize === "small" ? "active" : ""}`}
              title="Small Text"
            >
              A-
            </button>
            <button
              onClick={() => setFontSize("medium")}
              className={`btn-font ${fontSize === "medium" ? "active" : ""}`}
              title="Medium Text"
            >
              A
            </button>
            <button
              onClick={() => setFontSize("large")}
              className={`btn-font ${fontSize === "large" ? "active" : ""}`}
              title="Large Text"
            >
              A+
            </button>
          </div>

          {/* Theme Palette Modes */}
          <div className="theme-toggle-group">
            <button
              onClick={() => setThemeMode("light")}
              className={`btn-theme theme-light ${themeMode === "light" ? "active" : ""}`}
              title="Light Day Mode"
            >
              ☀️
            </button>
            <button
              onClick={() => setThemeMode("sepia")}
              className={`btn-theme theme-sepia ${themeMode === "sepia" ? "active" : ""}`}
              title="Warm Sepia Reading Mode"
            >
              📜
            </button>
            <button
              onClick={() => setThemeMode("dark")}
              className={`btn-theme theme-dark ${themeMode === "dark" ? "active" : ""}`}
              title="OLED Night Mode"
            >
              🌙
            </button>
          </div>

          {/* Bookmark Button */}
          <button
            onClick={() => setShowBookmarkModal(true)}
            className={`btn-tool ${isPageBookmarked ? "bookmarked-active" : ""}`}
            title="Bookmark Current Page"
          >
            {isPageBookmarked ? "🔖 Bookmarked" : "🏷️ Bookmark"}
          </button>

          {/* Fullscreen Toggle */}
          <button onClick={toggleFullscreen} className="btn-tool" title="Toggle Fullscreen">
            {isFullscreen ? "🗗" : "⛶"}
          </button>

          {/* Sidebar Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`btn-tool ${sidebarOpen ? "active" : ""}`}
            title="Toggle Index & Notes"
          >
            📑
          </button>
        </div>
      </header>

      {/* ==============================================================
          READER WORKSPACE (SIDEBAR + CANVAS)
      ============================================================== */}
      <div className="reader-workspace">
        {/* Left Collapsible Index Sidebar */}
        {sidebarOpen && (
          <aside className="reader-sidebar animate-slide-right">
            <div className="sidebar-tabs">
              <button
                onClick={() => setActiveTab("toc")}
                className={`tab-btn ${activeTab === "toc" ? "active" : ""}`}
              >
                Table of Contents
              </button>
              <button
                onClick={() => setActiveTab("bookmarks")}
                className={`tab-btn ${activeTab === "bookmarks" ? "active" : ""}`}
              >
                Bookmarks ({currentBookBookmarks.length})
              </button>
              <button
                onClick={() => setActiveTab("info")}
                className={`tab-btn ${activeTab === "info" ? "active" : ""}`}
              >
                Book Info
              </button>
            </div>

            <div className="sidebar-tab-content">
              {/* Table of Contents Tab */}
              {activeTab === "toc" && (
                <div className="reader-toc-list">
                  <h4 className="sidebar-heading">Document Chapters</h4>
                  <ul>
                    {previewPages.map((page) => (
                      <li
                        key={page.pageNumber}
                        onClick={() => setCurrentPage(page.pageNumber)}
                        className={`toc-entry ${currentPage === page.pageNumber ? "current" : ""}`}
                      >
                        <span className="entry-page">P. {page.pageNumber}</span>
                        <span className="entry-title">{page.title}</span>
                      </li>
                    ))}
                  </ul>

                  {book.tableOfContents && (
                    <div className="full-toc-preview mt-4">
                      <h4 className="sidebar-heading">Complete Print Index</h4>
                      <ol className="print-toc-list">
                        {book.tableOfContents.map((chap, i) => (
                          <li key={i}>{chap}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}

              {/* Bookmarks Tab */}
              {activeTab === "bookmarks" && (
                <div className="reader-bookmarks-list">
                  <h4 className="sidebar-heading">Your Saved Highlights</h4>
                  {currentBookBookmarks.length > 0 ? (
                    <ul>
                      {currentBookBookmarks.map((bm) => (
                        <li key={bm.id} className="bookmark-entry">
                          <div className="bm-top">
                            <span
                              onClick={() => setCurrentPage(bm.pageNumber)}
                              className="bm-page cursor-pointer"
                            >
                              Page {bm.pageNumber}
                            </span>
                            <button
                              onClick={() => removeBookmark(bm.id)}
                              className="btn-bm-delete"
                              title="Delete bookmark"
                            >
                              ×
                            </button>
                          </div>
                          <p className="bm-note">{bm.note}</p>
                          <span className="bm-time">{bm.timestamp}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="empty-bookmarks">
                      <p>No bookmarks on this title yet.</p>
                      <button
                        onClick={() => setShowBookmarkModal(true)}
                        className="btn btn-sm btn-teal mt-2"
                      >
                        + Add Bookmark on Page {currentPage}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Book Info Tab */}
              {activeTab === "info" && (
                <div className="reader-info-pane">
                  <img src={book.coverImage} alt={book.title} className="info-cover" />
                  <h4>{book.title}</h4>
                  <p className="info-author">By {book.author}</p>
                  <div className="info-grid">
                    <div>
                      <span>Language:</span>
                      <strong>{book.language}</strong>
                    </div>
                    <div>
                      <span>Year:</span>
                      <strong>{book.year}</strong>
                    </div>
                    <div>
                      <span>Shelf:</span>
                      <strong>{book.shelfLocation}</strong>
                    </div>
                    <div>
                      <span>ISBN:</span>
                      <strong>{book.isbn}</strong>
                    </div>
                  </div>
                  <p className="info-desc">{book.description}</p>
                </div>
              )}
            </div>

            {/* Reading Progress Indicator */}
            <div className="reading-progress-footer">
              <div className="progress-labels">
                <span>Reading Progress</span>
                <span>{Math.round((currentPage / totalPages) * 100)}%</span>
              </div>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${(currentPage / totalPages) * 100}%` }}
                />
              </div>
            </div>
          </aside>
        )}

        {/* Main Book Page Canvas */}
        <main
          className="reader-stage"
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top center" }}
        >
          <div className={`paper-page font-size-${fontSize}`}>
            {/* Header Folio */}
            <div className="page-folio-header">
              <span className="folio-library">Syed Zahoor Shah Hashmi Digital Library – Gwadar</span>
              <span className="folio-book">{book.title}</span>
            </div>

            {/* Chapter Header */}
            <div className="chapter-header-block">
              <span className="chapter-numeral">§ PAGE {currentPage} OF {totalPages}</span>
              <h1 className="chapter-heading">{currentContent.title}</h1>
            </div>

            {/* Body Text */}
            <div className="chapter-body">
              <p className="chapter-lead-paragraph">{currentContent.text}</p>

              <div className="academic-ornament">✦ ✦ ✦</div>

              <div className="historical-callout">
                <h4>Patron Notice & Archival Citation:</h4>
                <p>
                  This text is reproduced under the educational preservation initiative of the Gwadar Digital Library System. For academic citations, reference Call Number: <strong>{book.callNumber}</strong>, Syed Zahoor Shah Hashmi Digital Library, Marine Drive, Gwadar, Balochistan.
                </p>
              </div>
            </div>

            {/* Footer Folio */}
            <div className="page-folio-footer">
              <span>{book.author}</span>
              <span className="folio-page-number">— {currentPage} —</span>
              <span>Sayad Hashmi Special Collections</span>
            </div>
          </div>
        </main>
      </div>

      {/* Bookmark Modal */}
      {showBookmarkModal && (
        <div className="modal-backdrop" onClick={() => setShowBookmarkModal(false)}>
          <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Bookmark Page {currentPage}</h3>
              <button onClick={() => setShowBookmarkModal(false)} className="modal-close-btn">
                ×
              </button>
            </div>
            <form onSubmit={handleSaveBookmark} className="p-4">
              <p className="text-sm text-slate-600 mb-3">
                Save this page to your reading notes for quick reference during research.
              </p>
              <label className="filter-label">Add Note / Reference Tag</label>
              <textarea
                rows={3}
                placeholder="e.g. Important definition of Sayad Ganj etymology..."
                value={bookmarkNote}
                onChange={(e) => setBookmarkNote(e.target.value)}
                className="sidebar-input w-full mb-4"
                autoFocus
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowBookmarkModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-teal">
                  Save Bookmark
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

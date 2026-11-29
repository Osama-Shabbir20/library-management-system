// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Comprehensive Book Browsing Catalog Page
// ========================================================================

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import BookCard from "../components/BookCard";

export default function BrowseBooks() {
  const { books, categories, searchQuery, setSearchQuery, activeCategoryFilter, setActiveCategoryFilter, setSelectedBook } = useLibrary();
  const [searchParams, setSearchParams] = useSearchParams();

  // Local filter states
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedAvailability, setSelectedAvailability] = useState("all"); // 'all' | 'available' | 'digital'
  const [sortBy, setSortBy] = useState("relevance"); // 'relevance' | 'title-asc' | 'year-desc' | 'rating'
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'list'
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync category param from URL
  useEffect(() => {
    const catParam = searchParams.get("category");
    if (catParam) {
      setActiveCategoryFilter(catParam);
    }
  }, [searchParams, setActiveCategoryFilter]);

  // Extract unique languages from catalog
  const languages = useMemo(() => {
    const set = new Set(books.map((b) => b.language).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [books]);

  // Comprehensive Filter & Sort Logic
  const filteredBooks = useMemo(() => {
    return books
      .filter((book) => {
        // Search query match (title, author, subtitle, ISBN, callNumber)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = book.title?.toLowerCase().includes(q);
          const matchAuthor = book.author?.toLowerCase().includes(q);
          const matchSubtitle = book.subtitle?.toLowerCase().includes(q);
          const matchIsbn = book.isbn?.toLowerCase().includes(q);
          const matchCallNo = book.callNumber?.toLowerCase().includes(q);
          const matchCategory = book.categoryName?.toLowerCase().includes(q);
          if (!matchTitle && !matchAuthor && !matchSubtitle && !matchIsbn && !matchCallNo && !matchCategory) {
            return false;
          }
        }

        // Category filter
        if (activeCategoryFilter !== "all" && book.category !== activeCategoryFilter) {
          return false;
        }

        // Language filter
        if (selectedLanguage !== "all" && book.language !== selectedLanguage) {
          return false;
        }

        // Availability filter
        if (selectedAvailability === "available" && book.availableCopies <= 0) {
          return false;
        }
        if (selectedAvailability === "digital" && !book.isDigital) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "title-asc") {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === "year-desc") {
          return b.year - a.year;
        }
        if (sortBy === "rating") {
          return b.rating - a.rating;
        }
        return 0; // relevance / default order
      });
  }, [books, searchQuery, activeCategoryFilter, selectedLanguage, selectedAvailability, sortBy]);

  const resetAllFilters = () => {
    setSearchQuery("");
    setActiveCategoryFilter("all");
    setSelectedLanguage("all");
    setSelectedAvailability("all");
    setSortBy("relevance");
    setSearchParams({});
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    activeCategoryFilter !== "all" ||
    selectedLanguage !== "all" ||
    selectedAvailability !== "all";

  return (
    <div className="browse-page">
      {/* Catalog Header Banner */}
      <section className="catalog-header-banner">
        <div className="container">
          <div className="catalog-breadcrumb">
            <span>Home</span> / <span className="active">Library Catalog</span>
          </div>
          <h1 className="catalog-heading">Browse Library Catalog</h1>
          <p className="catalog-lead">
            Explore 48,000+ volumes, classical Balochi manuscripts, competitive CSS guides, and research archives curated for Gwadar.
          </p>
        </div>
      </section>

      <div className="container catalog-layout-container">
        {/* Mobile Filter Toggle */}
        <div className="mobile-filter-bar">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="btn btn-outline btn-block"
          >
            ⚙️ {mobileFilterOpen ? "Hide Filter Options" : "Filter & Refine Catalog"}
          </button>
        </div>

        {/* ==========================================================
            SIDEBAR FILTERS
        ========================================================== */}
        <aside className={`catalog-sidebar ${mobileFilterOpen ? "open" : ""}`}>
          <div className="sidebar-header">
            <h3>Filter Catalog</h3>
            {hasActiveFilters && (
              <button onClick={resetAllFilters} className="btn-reset-filters">
                Clear All
              </button>
            )}
          </div>

          {/* Quick Search inside Sidebar */}
          <div className="filter-group">
            <label className="filter-label">Search Query</label>
            <div className="sidebar-search-box">
              <input
                type="text"
                placeholder="Title, author, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="sidebar-input"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="clear-search-btn">
                  ×
                </button>
              )}
            </div>
          </div>

          {/* Availability / Format Filter */}
          <div className="filter-group">
            <label className="filter-label">Format & Availability</label>
            <div className="filter-radios">
              <label className="radio-label">
                <input
                  type="radio"
                  name="availability"
                  value="all"
                  checked={selectedAvailability === "all"}
                  onChange={() => setSelectedAvailability("all")}
                />
                <span>All Formats ({books.length})</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="availability"
                  value="digital"
                  checked={selectedAvailability === "digital"}
                  onChange={() => setSelectedAvailability("digital")}
                />
                <span>💻 Read Online (E-Books)</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="availability"
                  value="available"
                  checked={selectedAvailability === "available"}
                  onChange={() => setSelectedAvailability("available")}
                />
                <span>✓ Available on Shelf Now</span>
              </label>
            </div>
          </div>

          {/* Department / Category Filter */}
          <div className="filter-group">
            <label className="filter-label">Departments & Categories</label>
            <div className="filter-categories-list">
              <button
                onClick={() => setActiveCategoryFilter("all")}
                className={`cat-pill ${activeCategoryFilter === "all" ? "active" : ""}`}
              >
                All Departments
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategoryFilter(cat.id)}
                  className={`cat-pill ${activeCategoryFilter === cat.id ? "active" : ""}`}
                >
                  <span className="cat-icon">{cat.icon}</span>
                  <span className="cat-title">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Language Filter */}
          <div className="filter-group">
            <label className="filter-label">Language</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="sidebar-select"
            >
              <option value="all">All Languages</option>
              {languages.filter((l) => l !== "all").map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* ==========================================================
            CATALOG MAIN RESULTS
        ========================================================== */}
        <main className="catalog-main">
          {/* Top Control Bar */}
          <div className="catalog-control-bar">
            <div className="results-count-box">
              <span className="results-count">
                Showing <strong>{filteredBooks.length}</strong> of <strong>{books.length}</strong> titles
              </span>
              {activeCategoryFilter !== "all" && (
                <span className="active-filter-tag">
                  Category: {categories.find((c) => c.id === activeCategoryFilter)?.name}
                  <button onClick={() => setActiveCategoryFilter("all")}>×</button>
                </span>
              )}
              {selectedLanguage !== "all" && (
                <span className="active-filter-tag">
                  Language: {selectedLanguage}
                  <button onClick={() => setSelectedLanguage("all")}>×</button>
                </span>
              )}
              {selectedAvailability !== "all" && (
                <span className="active-filter-tag">
                  Format: {selectedAvailability === "digital" ? "E-Books" : "Available Copies"}
                  <button onClick={() => setSelectedAvailability("all")}>×</button>
                </span>
              )}
            </div>

            <div className="sort-view-tools">
              {/* Sort By Dropdown */}
              <div className="sort-selector">
                <label htmlFor="sort-select">Sort by:</label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-dropdown"
                >
                  <option value="relevance">Library Recommended</option>
                  <option value="title-asc">Title: A to Z</option>
                  <option value="year-desc">Publication Year (Newest)</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="view-mode-toggle">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`btn-view ${viewMode === "grid" ? "active" : ""}`}
                  title="Grid View"
                  aria-label="Grid View"
                >
                  ▦
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`btn-view ${viewMode === "list" ? "active" : ""}`}
                  title="Compact List View"
                  aria-label="List View"
                >
                  ☰
                </button>
              </div>
            </div>
          </div>

          {/* Book Catalog Grid or List */}
          {filteredBooks.length > 0 ? (
            <div className={viewMode === "grid" ? "books-grid" : "books-list-view"}>
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} onOpenDetails={setSelectedBook} />
              ))}
            </div>
          ) : (
            <div className="empty-catalog-state">
              <div className="empty-icon">🔍</div>
              <h3>No Books Match Your Criteria</h3>
              <p>
                We could not find any titles matching your search or active filters. Try broadening your keywords or resetting filters.
              </p>
              <button onClick={resetAllFilters} className="btn btn-teal">
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

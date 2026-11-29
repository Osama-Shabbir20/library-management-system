// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Primary Responsive Navigation Bar
// ========================================================================

import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const { currentUser, savedBookIds, borrowedBooks, setSearchQuery } = useLibrary();
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (localSearch.trim()) {
      setSearchQuery(localSearch.trim());
      navigate("/browse");
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const activeLoansCount = borrowedBooks.filter((b) => b.status === "active").length;

  return (
    <>
      {/* Top Heritage Notice Bar */}
      <div className="top-banner">
        <div className="container top-banner-content">
          <div className="banner-left">
            <span className="banner-badge">Gwadar Public Archive</span>
            <span>🏛️ Dedicated to the literary legacy of <strong>Syed Zahoor Shah Hashmi</strong> (1926–1978)</span>
          </div>
          <div className="banner-right">
            <span>📍 Marine Drive, Gwadar, Balochistan</span>
            <span className="divider">|</span>
            <span>🕒 Open Today: 8:00 AM – 9:00 PM</span>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <header className="main-header">
        <div className="container header-container">
          {/* Brand Logo & Title */}
          <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
            <img
              src="/logo.png"
              alt="Syed Zahoor Shah Hashmi Digital Library Logo"
              className="brand-logo-img"
            />
            <div className="brand-text">
              <h1 className="brand-title">
                Syed Zahoor Shah Hashmi
                <span className="brand-tag">Digital Library</span>
              </h1>
              <div className="brand-subtitles">
                <span className="urdu-title">سید ظہور شاہ ہاشمی ڈیجیٹل لائبریری – گوادر</span>
                <span className="balochi-title">بلوچستان ء لبزانی دلبند</span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="desktop-nav" aria-label="Main Navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Home
            </NavLink>
            <NavLink to="/browse" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Browse Books
            </NavLink>
            <NavLink to="/categories" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Categories
            </NavLink>
            <NavLink to="/ebooks" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              E-Books
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              About Library
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Contact
            </NavLink>
          </nav>

          {/* Action Tools */}
          <div className="header-actions">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="action-btn icon-btn"
              title="Search Catalog"
              aria-label="Toggle Search"
            >
              🔍
            </button>

            {/* Saved Wishlist */}
            <Link to="/account?tab=saved" className="action-btn icon-btn" title="Saved Books">
              🤍
              {savedBookIds.length > 0 && <span className="counter-badge">{savedBookIds.length}</span>}
            </Link>

            {/* User Account / Patron Card */}
            <Link to="/account" className="patron-badge" title="Patron Profile">
              <div className="patron-avatar">
                {currentUser?.name?.charAt(0) || "P"}
              </div>
              <div className="patron-info">
                <span className="patron-name">{currentUser?.name?.split(" ")[0] || "Patron"}</span>
                <span className="patron-id">{activeLoansCount} Active Loan{activeLoansCount === 1 ? "" : "s"}</span>
              </div>
            </Link>

            {/* Admin Portal Gateway */}
            <Link to="/admin" className="admin-portal-link" title="Administration Portal">
              <span className="admin-icon">⚙️</span>
              <span className="admin-text">Admin</span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-toggle"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Expandable Quick Search Bar */}
        {searchOpen && (
          <div className="quick-search-dropdown animate-fade-in">
            <div className="container">
              <form onSubmit={handleSearchSubmit} className="quick-search-form">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Search over 48,000+ books by title, author, Sayad Ganj keywords, or ISBN..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  autoFocus
                  className="quick-search-input"
                />
                <button type="submit" className="btn btn-teal">
                  Find Books
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="btn-cancel"
                >
                  Close
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <div className="brand-logo">
                <img
                  src="/logo.png"
                  alt="Syed Zahoor Shah Hashmi Digital Library Logo"
                  className="brand-logo-img"
                />
                <div>
                  <h3 className="brand-title">Syed Zahoor Shah Hashmi</h3>
                  <span className="urdu-title">ڈیجیٹل لائبریری – گوادر</span>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="close-drawer"
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mobile-search-box">
              <input
                type="text"
                placeholder="Search catalog..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            <nav className="mobile-nav-links">
              <NavLink to="/" end onClick={() => setMobileMenuOpen(false)}>
                🏠 Home
              </NavLink>
              <NavLink to="/browse" onClick={() => setMobileMenuOpen(false)}>
                📚 Browse Books Catalog
              </NavLink>
              <NavLink to="/categories" onClick={() => setMobileMenuOpen(false)}>
                ▦ Categories
              </NavLink>
              <NavLink to="/ebooks" onClick={() => setMobileMenuOpen(false)}>
                💻 E-Books & Manuscripts
              </NavLink>
              <NavLink to="/about" onClick={() => setMobileMenuOpen(false)}>
                🏛️ About Library & Syed Hashmi
              </NavLink>
              <NavLink to="/contact" onClick={() => setMobileMenuOpen(false)}>
                📍 Visit & Contact Us
              </NavLink>
              <div className="mobile-nav-divider" />
              <NavLink to="/account" onClick={() => setMobileMenuOpen(false)}>
                💳 Patron Digital Card & Loans
              </NavLink>
              <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className="mobile-admin-link">
                ⚙️ Librarian / Admin Portal
              </NavLink>
            </nav>

            <div className="mobile-drawer-footer">
              <p>📍 Marine Drive, Gwadar, Balochistan</p>
              <p>📞 +92 86 9201201</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

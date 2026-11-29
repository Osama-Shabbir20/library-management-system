// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// User Account & Patron Card Portal
// ========================================================================

import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import BookCard from "../components/BookCard";

export default function UserAccount() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "borrowed";
  const [activeTab, setActiveTab] = useState(initialTab);
  const navigate = useNavigate();

  const {
    currentUser,
    setCurrentUser,
    borrowedBooks,
    returnBook,
    renewBook,
    books,
    savedBookIds,
    toggleSaveBook,
    readingHistory,
    bookmarks,
    removeBookmark,
    setSelectedBook,
    showToast,
  } = useLibrary();

  // Authentication Mock states
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (authMode === "login") {
      setIsLoggedIn(true);
      showToast("Welcome back to Syed Zahoor Shah Hashmi Digital Library!", "success");
    } else {
      setCurrentUser({
        id: `USR-GWD-${Math.floor(1000 + Math.random() * 9000)}`,
        name: authName || "New Scholar",
        email: authEmail || "scholar@gwadar.edu.pk",
        membershipId: `GWD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        memberSince: "November 2026",
        role: "patron",
        department: "General Public Reader",
        phone: "+92 300 0000000",
        status: "Active Citizen Scholar",
        borrowingLimit: 5,
      });
      setIsLoggedIn(true);
      showToast("Account created successfully! Your Patron Card is now active.", "success");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    showToast("You have been signed out from library account", "info");
  };

  // Saved books list
  const savedBooks = books.filter((b) => savedBookIds.includes(b.id));

  // Active loans
  const activeLoans = borrowedBooks.filter((b) => b.status === "active");
  const pastLoans = borrowedBooks.filter((b) => b.status === "returned");

  if (!isLoggedIn) {
    return (
      <div className="account-page">
        <section className="catalog-header-banner">
          <div className="container">
            <h1 className="catalog-heading">Patron Portal & Membership</h1>
            <p className="catalog-lead">
              Access your digital library card, renew borrowed books, track e-reader bookmarks, and manage your research notes.
            </p>
          </div>
        </section>

        <div className="container py-16">
          <div className="auth-card-container">
            <div className="auth-toggle-tabs">
              <button
                onClick={() => setAuthMode("login")}
                className={`auth-tab ${authMode === "login" ? "active" : ""}`}
              >
                Sign In as Patron
              </button>
              <button
                onClick={() => setAuthMode("register")}
                className={`auth-tab ${authMode === "register" ? "active" : ""}`}
              >
                Register New Library Card
              </button>
            </div>

            <div className="auth-card-body">
              <h2 className="auth-card-title">
                {authMode === "login" ? "Welcome Back to Gwadar Library" : "Join Syed Hashmi Digital Library"}
              </h2>
              <p className="auth-card-sub">
                {authMode === "login"
                  ? "Enter your Patron ID or registered email address to access your bookshelf."
                  : "Free membership for all students, researchers, children, and citizens of Gwadar."}
              </p>

              <form onSubmit={handleAuthSubmit} className="auth-form">
                {authMode === "register" && (
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aslam Baloch"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="form-control"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Email Address or Patron ID</label>
                  <input
                    type="text"
                    required
                    placeholder="name@gwadar.edu.pk or GWD-2026-XXXX"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="form-control"
                  />
                </div>

                <button type="submit" className="btn btn-teal btn-lg btn-block mt-4">
                  {authMode === "login" ? "Sign In to Patron Account ➔" : "Create My Patron Card ➔"}
                </button>
              </form>

              <div className="auth-guest-helper mt-6 text-center">
                <span className="text-sm text-slate-500">
                  Demo visitor? Click above with any input to test patron features.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="account-page">
      {/* Header Banner */}
      <section className="catalog-header-banner">
        <div className="container">
          <div className="catalog-breadcrumb">
            <Link to="/">Home</Link> / <span className="active">Patron Portal</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="catalog-heading">Patron Digital Portal</h1>
              <p className="catalog-lead">
                Welcome, <strong>{currentUser.name}</strong> • {currentUser.status}
              </p>
            </div>
            <button onClick={handleLogout} className="btn btn-outline-white btn-sm">
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="container py-10">
        {/* ==============================================================
            1. DIGITAL PATRON CARD VISUAL EMBLEM
        ============================================================== */}
        <div className="patron-card-hero animate-scale-in">
          <div className="patron-card-front">
            <div className="p-card-top">
              <div className="p-card-library-brand">
                <img src="/logo.png" alt="Syed Zahoor Shah Hashmi Digital Library Logo" className="p-card-logo-img" />
                <div>
                  <h3>Syed Zahoor Shah Hashmi Digital Library</h3>
                  <span>Gwadar, Balochistan • Public Digital Pass</span>
                </div>
              </div>
              <span className="p-chip">GOLD SCHOLAR</span>
            </div>

            <div className="p-card-middle">
              <div className="p-card-avatar">
                {currentUser.name.charAt(0)}
              </div>
              <div className="p-card-details">
                <h2 className="p-patron-name">{currentUser.name}</h2>
                <span className="p-department">{currentUser.department}</span>
                <div className="p-id-strip">
                  <span>CARD NO: <strong>{currentUser.membershipId}</strong></span>
                  <span>ISSUED: <strong>{currentUser.memberSince}</strong></span>
                </div>
              </div>
            </div>

            <div className="p-card-bottom">
              <div className="p-barcode">||| | ||||| || |||| ||| |||| | |||| || |||</div>
              <span className="p-validity">VALID FOR ALL RESEARCH TERMINALS & PHYSICAL LOANS</span>
            </div>
          </div>

          {/* Quick Stats Panel */}
          <div className="patron-quick-metrics">
            <div className="metric-box">
              <span className="metric-num">{activeLoans.length}</span>
              <span className="metric-title">Active Book Loans</span>
            </div>
            <div className="metric-box">
              <span className="metric-num">{savedBooks.length}</span>
              <span className="metric-title">Saved Books</span>
            </div>
            <div className="metric-box">
              <span className="metric-num">{readingHistory.length}</span>
              <span className="metric-title">E-Books Opened</span>
            </div>
            <div className="metric-box">
              <span className="metric-num">{bookmarks.length}</span>
              <span className="metric-title">Bookmarks & Notes</span>
            </div>
          </div>
        </div>

        {/* ==============================================================
            2. PATRON PORTAL TABS
        ============================================================== */}
        <div className="patron-tabs-bar">
          <button
            onClick={() => setActiveTab("borrowed")}
            className={`patron-tab ${activeTab === "borrowed" ? "active" : ""}`}
          >
            📚 Borrowed Books ({activeLoans.length})
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={`patron-tab ${activeTab === "saved" ? "active" : ""}`}
          >
            ❤️ Saved Books ({savedBooks.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`patron-tab ${activeTab === "history" ? "active" : ""}`}
          >
            📖 Reading History ({readingHistory.length})
          </button>
          <button
            onClick={() => setActiveTab("bookmarks")}
            className={`patron-tab ${activeTab === "bookmarks" ? "active" : ""}`}
          >
            🔖 Bookmarks ({bookmarks.length})
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`patron-tab ${activeTab === "settings" ? "active" : ""}`}
          >
            ⚙️ Card Settings
          </button>
        </div>

        {/* Tab 1: Borrowed Books */}
        {activeTab === "borrowed" && (
          <div className="tab-pane animate-fade-in">
            <div className="pane-header">
              <h3>Currently Issued Books on Your Patron Card</h3>
              <p>Physical books borrowed from the Gwadar library desks. Standard borrowing period is 14 days.</p>
            </div>

            {activeLoans.length > 0 ? (
              <div className="borrowed-books-table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Title & Author</th>
                      <th>Category</th>
                      <th>Shelf Location</th>
                      <th>Borrow Date</th>
                      <th>Due Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeLoans.map((loan) => (
                      <tr key={loan.id}>
                        <td>
                          <strong>{loan.title}</strong>
                          <span className="table-sub">{loan.author}</span>
                        </td>
                        <td>{loan.category}</td>
                        <td>
                          <span className="badge badge-teal">{loan.shelfLocation}</span>
                        </td>
                        <td>{loan.borrowDate}</td>
                        <td>
                          <span className="due-date font-semibold text-teal-800">{loan.dueDate}</span>
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <button
                              onClick={() => renewBook(loan.id)}
                              className="btn btn-sm btn-outline"
                              title="Extend loan for 14 days"
                            >
                              Renew Loan
                            </button>
                            <button
                              onClick={() => returnBook(loan.id)}
                              className="btn btn-sm btn-teal"
                              title="Return to library desk"
                            >
                              Return Book
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-catalog-state text-center py-10">
                <p className="text-slate-600 mb-4">You have no active physical book loans at this moment.</p>
                <Link to="/browse" className="btn btn-teal">
                  Browse Catalog to Borrow a Book ➔
                </Link>
              </div>
            )}

            {/* Past Returned Books */}
            {pastLoans.length > 0 && (
              <div className="mt-12">
                <h4 className="text-lg font-semibold text-slate-800 mb-4">Past Loan History</h4>
                <div className="borrowed-books-table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Issued Date</th>
                        <th>Returned Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastLoans.map((loan) => (
                        <tr key={loan.id}>
                          <td>{loan.title}</td>
                          <td>{loan.borrowDate}</td>
                          <td>{loan.returnDate || "Returned"}</td>
                          <td>
                            <span className="badge badge-lang">Returned ✓</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Books */}
        {activeTab === "saved" && (
          <div className="tab-pane animate-fade-in">
            <div className="pane-header">
              <h3>Saved Books & Research Wishlist</h3>
              <p>Books you have bookmarked for future reading or physical reservation.</p>
            </div>

            {savedBooks.length > 0 ? (
              <div className="books-grid">
                {savedBooks.map((book) => (
                  <BookCard key={book.id} book={book} onOpenDetails={setSelectedBook} />
                ))}
              </div>
            ) : (
              <div className="empty-catalog-state text-center py-10">
                <p className="text-slate-600 mb-4">Your saved reading list is currently empty.</p>
                <Link to="/browse" className="btn btn-teal">
                  Discover Books to Save ➔
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Reading History */}
        {activeTab === "history" && (
          <div className="tab-pane animate-fade-in">
            <div className="pane-header">
              <h3>Digital Reading History & Progress</h3>
              <p>Resume reading e-books exactly where you left off in the digital reader.</p>
            </div>

            {readingHistory.length > 0 ? (
              <div className="reading-history-grid">
                {readingHistory.map((item, idx) => (
                  <div key={idx} className="history-card">
                    <div className="history-info">
                      <h4>{item.title}</h4>
                      <p className="text-sm text-slate-600">By {item.author}</p>
                      <div className="history-meta">
                        <span>Last read: {item.lastReadDate}</span>
                        <span>Page {item.lastPage} of {item.totalPages}</span>
                      </div>
                      <div className="progress-bar-track mt-3">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${item.progressPercent}%` }}
                        />
                      </div>
                    </div>
                    <Link
                      to={`/reader/${item.bookId}`}
                      className="btn btn-teal btn-sm whitespace-nowrap"
                    >
                      Resume Reading ➔
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-catalog-state text-center py-10">
                <p className="text-slate-600 mb-4">You have not opened any digital e-books yet.</p>
                <Link to="/ebooks" className="btn btn-teal">
                  Explore Digital E-Books ➔
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Bookmarks */}
        {activeTab === "bookmarks" && (
          <div className="tab-pane animate-fade-in">
            <div className="pane-header">
              <h3>Saved Digital Reader Bookmarks</h3>
              <p>Page quotes, notes, and scholarly highlights saved while reading in the digital viewer.</p>
            </div>

            {bookmarks.length > 0 ? (
              <div className="bookmarks-grid">
                {bookmarks.map((bm) => (
                  <div key={bm.id} className="bookmark-card">
                    <div className="bm-header">
                      <span className="bm-book-title">{bm.bookTitle}</span>
                      <button
                        onClick={() => removeBookmark(bm.id)}
                        className="btn-bm-delete"
                        title="Remove bookmark"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="bm-page-badge">Page {bm.pageNumber}</div>
                    <p className="bm-note-text">"{bm.note}"</p>
                    <div className="bm-footer">
                      <span className="bm-date">{bm.timestamp}</span>
                      <Link to={`/reader/${bm.bookId}`} className="btn-read-page">
                        Open Page ➔
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-catalog-state text-center py-10">
                <p className="text-slate-600">No bookmarks saved yet. Use the 🏷️ Bookmark button while reading any e-book.</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Settings */}
        {activeTab === "settings" && (
          <div className="tab-pane animate-fade-in max-w-xl">
            <div className="pane-header">
              <h3>Patron Profile Settings</h3>
              <p>Update your contact details and communication preferences.</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast("Profile settings saved successfully!", "success");
              }}
              className="settings-form space-y-4"
            >
              <div className="form-group">
                <label>Patron Full Name</label>
                <input
                  type="text"
                  value={currentUser.name}
                  onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={currentUser.email}
                  onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={currentUser.phone}
                  onChange={(e) => setCurrentUser({ ...currentUser, phone: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label>Department / Affiliation</label>
                <input
                  type="text"
                  value={currentUser.department}
                  onChange={(e) => setCurrentUser({ ...currentUser, department: e.target.value })}
                  className="form-control"
                />
              </div>

              <button type="submit" className="btn btn-teal">
                Save Profile Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

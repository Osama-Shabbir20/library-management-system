// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Professional Administration & Librarian Dashboard
// ========================================================================

import { useState } from "react";
import { Link } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";

export default function AdminDashboard() {
  const {
    books,
    categories,
    borrowedBooks,
    returnBook,
    renewBook,
    addBook,
    deleteBook,
    showToast,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState("overview"); // 'overview' | 'books' | 'circulation' | 'patrons' | 'categories' | 'reports'
  const [bookSearch, setBookSearch] = useState("");
  const [showAddBookModal, setShowAddBookModal] = useState(false);

  // Form state for adding new book
  const [newBook, setNewBook] = useState({
    title: "",
    subtitle: "",
    author: "",
    category: "balochi-literature",
    language: "Balochi",
    year: 2026,
    publisher: "Sayad Hashmi Academy",
    isbn: "978-969-904-",
    shelfLocation: "Hall A – Shelf 105",
    callNumber: "BAL-",
    totalCopies: 5,
    availableCopies: 5,
    isDigital: true,
    isPhysical: true,
    description: "",
  });

  // Calculation Metrics
  const totalBooksCount = books.reduce((acc, b) => acc + (b.totalCopies || 5), 0);
  const availableBooksCount = books.reduce((acc, b) => acc + (b.availableCopies || 0), 0);
  const activeLoans = borrowedBooks.filter((b) => b.status === "active");
  const overdueCount = activeLoans.filter((b) => new Date(b.dueDate) < new Date()).length;

  const handleAddBookSubmit = (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) {
      showToast("Please provide title and author", "warning");
      return;
    }

    const categoryObj = categories.find((c) => c.id === newBook.category);
    addBook({
      ...newBook,
      categoryName: categoryObj ? categoryObj.name : "General Collection",
      year: parseInt(newBook.year) || 2026,
      totalCopies: parseInt(newBook.totalCopies) || 5,
      availableCopies: parseInt(newBook.availableCopies) || 5,
    });

    setShowAddBookModal(false);
    setNewBook({
      title: "",
      subtitle: "",
      author: "",
      category: "balochi-literature",
      language: "Balochi",
      year: 2026,
      publisher: "Sayad Hashmi Academy",
      isbn: "978-969-904-",
      shelfLocation: "Hall A – Shelf 105",
      callNumber: "BAL-",
      totalCopies: 5,
      availableCopies: 5,
      isDigital: true,
      isPhysical: true,
      description: "",
    });
  };

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.author.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.categoryName?.toLowerCase().includes(bookSearch.toLowerCase())
  );

  return (
    <div className="admin-portal-page">
      {/* Admin Top Header Bar */}
      <header className="admin-header-bar">
        <div className="container admin-header-content">
          <div className="admin-brand">
            <img src="/logo.png" alt="Syed Zahoor Shah Hashmi Digital Library Logo" className="admin-logo-img" />
            <div>
              <h1 className="admin-title">Syed Zahoor Shah Hashmi Digital Library</h1>
              <span className="admin-subtitle">Librarian Management & Cataloging System • Gwadar Desk</span>
            </div>
          </div>

          <div className="admin-user-tag">
            <span className="status-indicator-live" />
            <span>Chief Librarian: <strong>Osama Baloch</strong></span>
            <Link to="/" className="btn btn-sm btn-outline-white ml-4">
              ← Public Site
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* ==========================================================
            1. KPI METRICS CARDS
        ========================================================== */}
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card">
            <div className="kpi-icon-box bg-teal-soft">📚</div>
            <div>
              <span className="kpi-label">Total Cataloged Volumes</span>
              <h3 className="kpi-val">{totalBooksCount.toLocaleString()}</h3>
              <span className="kpi-trend text-teal">Across 12 Departments</span>
            </div>
          </div>

          <div className="admin-kpi-card">
            <div className="kpi-icon-box bg-blue-soft">👥</div>
            <div>
              <span className="kpi-label">Registered Patrons</span>
              <h3 className="kpi-val">19,842</h3>
              <span className="kpi-trend text-blue">Students, Scholars & Citizens</span>
            </div>
          </div>

          <div className="admin-kpi-card">
            <div className="kpi-icon-box bg-amber-soft">📤</div>
            <div>
              <span className="kpi-label">Currently Issued Loans</span>
              <h3 className="kpi-val">{activeLoans.length}</h3>
              <span className="kpi-trend text-amber">{overdueCount} Overdue Notices</span>
            </div>
          </div>

          <div className="admin-kpi-card">
            <div className="kpi-icon-box bg-emerald-soft">💻</div>
            <div>
              <span className="kpi-label">Digital E-Reader Hits</span>
              <h3 className="kpi-val">68,450</h3>
              <span className="kpi-trend text-emerald">+24% this semester</span>
            </div>
          </div>
        </div>

        {/* ==========================================================
            2. ADMIN NAVIGATION TABS
        ========================================================== */}
        <div className="admin-nav-tabs">
          <button
            onClick={() => setActiveTab("overview")}
            className={`admin-tab-btn ${activeTab === "overview" ? "active" : ""}`}
          >
            📊 System Overview
          </button>
          <button
            onClick={() => setActiveTab("books")}
            className={`admin-tab-btn ${activeTab === "books" ? "active" : ""}`}
          >
            📚 Book Management ({books.length})
          </button>
          <button
            onClick={() => setActiveTab("circulation")}
            className={`admin-tab-btn ${activeTab === "circulation" ? "active" : ""}`}
          >
            🔄 Circulation & Loans ({activeLoans.length})
          </button>
          <button
            onClick={() => setActiveTab("patrons")}
            className={`admin-tab-btn ${activeTab === "patrons" ? "active" : ""}`}
          >
            👤 Patron Directory
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`admin-tab-btn ${activeTab === "categories" ? "active" : ""}`}
          >
            ▦ Departments & Shelves
          </button>
          <button
            onClick={() => setActiveTab("reports")}
            className={`admin-tab-btn ${activeTab === "reports" ? "active" : ""}`}
          >
            📈 Statistical Reports
          </button>
        </div>

        {/* ==========================================================
            TAB 1: SYSTEM OVERVIEW & AUDIT FEED
        ========================================================== */}
        {activeTab === "overview" && (
          <div className="admin-overview-grid animate-fade-in">
            {/* Quick Actions Panel */}
            <div className="admin-card">
              <h3 className="admin-card-title">Quick Desk Operations</h3>
              <p className="text-sm text-slate-600 mb-4">Common administrative and circulation tasks for the Gwadar front desk.</p>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setShowAddBookModal(true)} className="btn btn-teal">
                  + Add New Book Record
                </button>
                <button onClick={() => setActiveTab("circulation")} className="btn btn-secondary">
                  Issue / Return Books
                </button>
                <button onClick={() => setActiveTab("patrons")} className="btn btn-outline">
                  Register New Member
                </button>
                <button onClick={() => setActiveTab("reports")} className="btn btn-outline">
                  Print Circulation Report
                </button>
              </div>
            </div>

            {/* Real-time Activity Feed */}
            <div className="admin-card">
              <h3 className="admin-card-title">Live Library Activity Log</h3>
              <div className="audit-feed">
                <div className="audit-item">
                  <span className="audit-icon text-teal">✓</span>
                  <div>
                    <p className="audit-text"><strong>Sayad Ganj (سید گنج)</strong> issued to Patron <strong>Osama Baloch (GWD-2026-8842)</strong></p>
                    <span className="audit-time">Today, 2:15 PM • Desk Terminal 1</span>
                  </div>
                </div>
                <div className="audit-item">
                  <span className="audit-icon text-blue">💻</span>
                  <div>
                    <p className="audit-text">E-Book <strong>Gwadar: Maritime Crossroads</strong> opened in Digital Reader by Scholar from University of Balochistan</p>
                    <span className="audit-time">Today, 1:40 PM • Online Reader</span>
                  </div>
                </div>
                <div className="audit-item">
                  <span className="audit-icon text-emerald">👤</span>
                  <div>
                    <p className="audit-text">New Student Patron registered: <strong>Farhan Qadir (GWD-2026-8914)</strong></p>
                    <span className="audit-time">Today, 11:20 AM • Marine Drive Reception</span>
                  </div>
                </div>
                <div className="audit-item">
                  <span className="audit-icon text-amber">🔄</span>
                  <div>
                    <p className="audit-text">Loan extended for <strong>Artificial Intelligence Foundations</strong> by 14 days</p>
                    <span className="audit-time">Yesterday, 4:55 PM • Patron Online Portal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================================
            TAB 2: BOOK MANAGEMENT
        ========================================================== */}
        {activeTab === "books" && (
          <div className="admin-card animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="admin-card-title">Library Book Inventory</h3>
                <p className="text-sm text-slate-600">Search, catalog new acquisitions, update shelf call numbers, and track copies.</p>
              </div>
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Filter books by title or author..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="form-control w-64"
                />
                <button onClick={() => setShowAddBookModal(true)} className="btn btn-teal">
                  + Add Book
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Title & Author</th>
                    <th>Department</th>
                    <th>Language</th>
                    <th>Call Number</th>
                    <th>Shelf</th>
                    <th>Available / Total</th>
                    <th>Format</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map((book) => (
                    <tr key={book.id}>
                      <td>
                        <strong>{book.title}</strong>
                        <span className="table-sub">{book.author}</span>
                      </td>
                      <td>{book.categoryName}</td>
                      <td>
                        <span className="badge badge-lang">{book.language}</span>
                      </td>
                      <td><code>{book.callNumber}</code></td>
                      <td>{book.shelfLocation}</td>
                      <td>
                        <span className={`badge ${book.availableCopies > 0 ? "badge-teal" : "badge-red"}`}>
                          {book.availableCopies} / {book.totalCopies || 5}
                        </span>
                      </td>
                      <td>
                        {book.isDigital && <span className="text-xs mr-1">💻 E-Book</span>}
                        {book.isPhysical && <span className="text-xs">📖 Print</span>}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <Link to={`/reader/${book.id}`} className="btn btn-sm btn-outline" title="Preview Reader">
                            👁️
                          </Link>
                          <button
                            onClick={() => deleteBook(book.id)}
                            className="btn btn-sm btn-danger"
                            title="Delete book record"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================================
            TAB 3: CIRCULATION & LOANS
        ========================================================== */}
        {activeTab === "circulation" && (
          <div className="admin-card animate-fade-in">
            <div className="pane-header mb-6">
              <h3 className="admin-card-title">Circulation & Physical Loans Desk</h3>
              <p className="text-sm text-slate-600">Track all active physical loans, renew dates, and process book returns.</p>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Loan ID</th>
                    <th>Book Title</th>
                    <th>Patron ID</th>
                    <th>Issued Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Desk Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowedBooks.map((loan) => (
                    <tr key={loan.id}>
                      <td><code>{loan.id}</code></td>
                      <td>
                        <strong>{loan.title}</strong>
                        <span className="table-sub">{loan.author}</span>
                      </td>
                      <td><code>GWD-2026-8842</code></td>
                      <td>{loan.borrowDate}</td>
                      <td>{loan.dueDate}</td>
                      <td>
                        <span className={`badge ${loan.status === "active" ? "badge-teal" : "badge-lang"}`}>
                          {loan.status === "active" ? "Active Loan" : "Returned"}
                        </span>
                      </td>
                      <td>
                        {loan.status === "active" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => renewBook(loan.id)}
                              className="btn btn-sm btn-outline"
                            >
                              Renew +14d
                            </button>
                            <button
                              onClick={() => returnBook(loan.id)}
                              className="btn btn-sm btn-teal"
                            >
                              Check-In Return
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">Archived</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==========================================================
            TAB 4: PATRON DIRECTORY
        ========================================================== */}
        {activeTab === "patrons" && (
          <div className="admin-card animate-fade-in">
            <h3 className="admin-card-title mb-2">Registered Patrons of Gwadar Library</h3>
            <p className="text-sm text-slate-600 mb-6">Directory of verified students, faculty members, civil service aspirants, and citizens.</p>

            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patron ID</th>
                  <th>Full Name</th>
                  <th>Affiliation / College</th>
                  <th>Phone</th>
                  <th>Membership Tier</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>GWD-2026-8842</code></td>
                  <td><strong>Osama Shabbir Baloch</strong></td>
                  <td>Department of Computer Science, Gwadar</td>
                  <td>+92 321 9876543</td>
                  <td><span className="badge badge-teal">Gold Scholar</span></td>
                  <td><span className="badge badge-teal">Active</span></td>
                </tr>
                <tr>
                  <td><code>GWD-2026-8810</code></td>
                  <td><strong>Zubair Ahmed Baloch</strong></td>
                  <td>Balochistan Civil Service Academy</td>
                  <td>+92 300 2345678</td>
                  <td><span className="badge badge-teal">Research Fellow</span></td>
                  <td><span className="badge badge-teal">Active</span></td>
                </tr>
                <tr>
                  <td><code>GWD-2026-8794</code></td>
                  <td><strong>Dr. Parveen M. Qazi</strong></td>
                  <td>University of Balochistan, Linguistics</td>
                  <td>+92 333 4567890</td>
                  <td><span className="badge badge-category">Visiting Scholar</span></td>
                  <td><span className="badge badge-teal">Active</span></td>
                </tr>
                <tr>
                  <td><code>GWD-2026-8740</code></td>
                  <td><strong>Maryam Bint-e-Hussain</strong></td>
                  <td>Gwadar Girls Degree College</td>
                  <td>+92 312 6789012</td>
                  <td><span className="badge badge-lang">Student</span></td>
                  <td><span className="badge badge-teal">Active</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* ==========================================================
            TAB 5: CATEGORIES & SHELVES
        ========================================================== */}
        {activeTab === "categories" && (
          <div className="admin-card animate-fade-in">
            <h3 className="admin-card-title mb-2">Library Departments & Shelf Allocation</h3>
            <p className="text-sm text-slate-600 mb-6">Manage the 12 academic halls, classification ranges, and physical stacks.</p>

            <table className="custom-table">
              <thead>
                <tr>
                  <th>Department Name</th>
                  <th>Urdu / Balochi Title</th>
                  <th>Assigned Physical Shelf Location</th>
                  <th>Catalog Volumes</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>
                      <span className="mr-2">{cat.icon}</span>
                      <strong>{cat.name}</strong>
                    </td>
                    <td>{cat.nameUrdu}</td>
                    <td><code>{cat.shelf}</code></td>
                    <td>{cat.bookCount.toLocaleString()} Titles</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ==========================================================
            TAB 6: REPORTS & ANALYTICS
        ========================================================== */}
        {activeTab === "reports" && (
          <div className="admin-card animate-fade-in">
            <h3 className="admin-card-title mb-2">Gwadar Public Library Analytics & Reports</h3>
            <p className="text-sm text-slate-600 mb-6">Annual circulation statistics, digital reader utilization, and peak visit hours.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="stat-card text-left p-6 border rounded-xl">
                <h4>Top Borrowed Genre</h4>
                <div className="text-2xl font-bold text-teal mt-2">Balochi Literature (38%)</div>
                <p className="text-xs text-slate-500 mt-1">Followed by CSS Preparation (27%)</p>
              </div>
              <div className="stat-card text-left p-6 border rounded-xl">
                <h4>Digital Reader Sessions</h4>
                <div className="text-2xl font-bold text-blue mt-2">1,840 Daily Reads</div>
                <p className="text-xs text-slate-500 mt-1">Average session: 42 minutes</p>
              </div>
              <div className="stat-card text-left p-6 border rounded-xl">
                <h4>Peak Reading Hours</h4>
                <div className="text-2xl font-bold text-amber mt-2">3:00 PM – 7:30 PM</div>
                <p className="text-xs text-slate-500 mt-1">Quiet study carrels 98% occupied</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==========================================================
          ADD NEW BOOK MODAL
      ========================================================== */}
      {showAddBookModal && (
        <div className="modal-backdrop" onClick={() => setShowAddBookModal(false)}>
          <div className="modal-card modal-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Catalog New Book into Gwadar Digital Library</h3>
              <button onClick={() => setShowAddBookModal(false)} className="modal-close-btn">
                ×
              </button>
            </div>

            <form onSubmit={handleAddBookSubmit} className="p-6 space-y-4">
              <div className="form-row">
                <div className="form-group">
                  <label>Book Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sayad Ganj or Maritime History"
                    value={newBook.title}
                    onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label>Author *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Syed Zahoor Shah Hashmi"
                    value={newBook.author}
                    onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Department / Category</label>
                  <select
                    value={newBook.category}
                    onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
                    className="form-control"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={newBook.language}
                    onChange={(e) => setNewBook({ ...newBook, language: e.target.value })}
                    className="form-control"
                  >
                    <option value="Balochi">Balochi (بلوچی)</option>
                    <option value="Urdu">Urdu (اردو)</option>
                    <option value="English">English</option>
                    <option value="Arabic">Arabic (العربية)</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Publication Year</label>
                  <input
                    type="number"
                    value={newBook.year}
                    onChange={(e) => setNewBook({ ...newBook, year: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label>Publisher</label>
                  <input
                    type="text"
                    value={newBook.publisher}
                    onChange={(e) => setNewBook({ ...newBook, publisher: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Shelf Location in Gwadar Library</label>
                  <input
                    type="text"
                    value={newBook.shelfLocation}
                    onChange={(e) => setNewBook({ ...newBook, shelfLocation: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label>Call Classification Number</label>
                  <input
                    type="text"
                    value={newBook.callNumber}
                    onChange={(e) => setNewBook({ ...newBook, callNumber: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Physical Copies</label>
                  <input
                    type="number"
                    value={newBook.totalCopies}
                    onChange={(e) =>
                      setNewBook({
                        ...newBook,
                        totalCopies: e.target.value,
                        availableCopies: e.target.value,
                      })
                    }
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label>ISBN</label>
                  <input
                    type="text"
                    value={newBook.isbn}
                    onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description & Summary</label>
                <textarea
                  rows={3}
                  placeholder="Enter scholarly synopsis..."
                  value={newBook.description}
                  onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddBookModal(false)}
                  className="btn btn-outline flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-teal flex-1">
                  Save to Library Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

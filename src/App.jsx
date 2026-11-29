import { useEffect, useMemo, useState } from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
} from "react-router-dom";

import {
  collection,
  onSnapshot,
} from "firebase/firestore";

import { db } from "./services/firebase";

// ======================================================
// PAGES
// ======================================================

import Books from "./pages/Books";
import Members from "./pages/Members";
import IssueBooks from "./pages/IssueBooks";
  import Categories from "./pages/Categories";
  import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

// ======================================================
// DASHBOARD
// ======================================================

function Dashboard() {

  // ====================================================
  // DATA
  // ====================================================

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // ====================================================
  // LOADING
  // ====================================================

  const [loadingBooks, setLoadingBooks] =
    useState(true);

  const [loadingMembers, setLoadingMembers] =
    useState(true);

  const [loadingTransactions, setLoadingTransactions] =
    useState(true);

  // ====================================================
  // ERRORS
  // ====================================================

  const [booksError, setBooksError] =
    useState("");

  const [membersError, setMembersError] =
    useState("");

  const [transactionsError, setTransactionsError] =
    useState("");

  // ====================================================
  // CURRENT DATE
  // ====================================================

  const today = useMemo(() => {
    return new Date()
      .toISOString()
      .split("T")[0];
  }, []);

  // ====================================================
  // LOAD BOOKS
  // ====================================================

  useEffect(() => {

    const booksRef =
      collection(db, "books");

    const unsubscribe =
      onSnapshot(
        booksRef,

        (snapshot) => {

          const booksData =
            snapshot.docs.map(
              (document) => ({
                id: document.id,
                ...document.data(),
              })
            );

          setBooks(booksData);
          setLoadingBooks(false);
          setBooksError("");

        },

        (error) => {

          console.error(
            "Dashboard - books error:",
            error
          );

          setBooksError(
            "Unable to load books."
          );

          setLoadingBooks(false);

        }
      );

    return () => unsubscribe();

  }, []);

  // ====================================================
  // LOAD MEMBERS
  // ====================================================

  useEffect(() => {

    const membersRef =
      collection(db, "members");

    const unsubscribe =
      onSnapshot(
        membersRef,

        (snapshot) => {

          const membersData =
            snapshot.docs.map(
              (document) => ({
                id: document.id,
                ...document.data(),
              })
            );

          setMembers(membersData);
          setLoadingMembers(false);
          setMembersError("");

        },

        (error) => {

          console.error(
            "Dashboard - members error:",
            error
          );

          setMembersError(
            "Unable to load members."
          );

          setLoadingMembers(false);

        }
      );

    return () => unsubscribe();

  }, []);

  // ====================================================
  // LOAD TRANSACTIONS
  // ====================================================

  useEffect(() => {

    const transactionsRef =
      collection(
        db,
        "issuedBooks"
      );

    const unsubscribe =
      onSnapshot(
        transactionsRef,

        (snapshot) => {

          const transactionsData =
            snapshot.docs.map(
              (document) => ({
                id: document.id,
                ...document.data(),
              })
            );

          setTransactions(
            transactionsData
          );

          setLoadingTransactions(
            false
          );

          setTransactionsError("");

        },

        (error) => {

          console.error(
            "Dashboard - transactions error:",
            error
          );

          setTransactionsError(
            "Unable to load transactions."
          );

          setLoadingTransactions(
            false
          );

        }
      );

    return () => unsubscribe();

  }, []);

  // ====================================================
  // TRANSACTION STATUS
  // ====================================================

  const getTransactionStatus = (
    transaction
  ) => {

    if (
      transaction.status ===
      "Returned"
    ) {
      return "Returned";
    }

    if (
      transaction.status ===
        "Issued" &&
      transaction.dueDate &&
      transaction.dueDate < today
    ) {
      return "Overdue";
    }

    return "Issued";
  };

  // ====================================================
  // STATUS CLASS
  // ====================================================

  const getStatusClass = (
    status
  ) => {

    if (
      status === "Returned"
    ) {
      return "returned";
    }

    if (
      status === "Overdue"
    ) {
      return "overdue";
    }

    return "issued";
  };

  // ====================================================
  // DASHBOARD STATISTICS
  // ====================================================

  const statistics = useMemo(() => {

    const totalBooks =
      books.length;

    const totalMembers =
      members.length;

    const totalCopies =
      books.reduce(
        (total, book) => {

          return (
            total +
            Number(
              book.quantity ?? 0
            )
          );

        },
        0
      );

    const availableCopies =
      books.reduce(
        (total, book) => {

          return (
            total +
            Number(
              book.availableQuantity ??
              book.quantity ??
              0
            )
          );

        },
        0
      );

    const borrowedCopies =
      Math.max(
        totalCopies -
        availableCopies,
        0
      );

    let issued = 0;
    let overdue = 0;
    let returned = 0;

    transactions.forEach(
      (transaction) => {

        const status =
          getTransactionStatus(
            transaction
          );

        if (
          status === "Issued"
        ) {
          issued++;
        }

        if (
          status === "Overdue"
        ) {
          overdue++;
        }

        if (
          status === "Returned"
        ) {
          returned++;
        }

      }
    );

    return {

      totalBooks,

      totalMembers,

      totalCopies,

      availableCopies,

      borrowedCopies,

      issued,

      overdue,

      returned,

      totalTransactions:
        transactions.length,

    };

  }, [
    books,
    members,
    transactions,
    today,
  ]);

  // ====================================================
  // RECENT TRANSACTIONS
  // ====================================================

  const recentTransactions =
    useMemo(() => {

      return [...transactions]
        .sort(
          (a, b) => {

            const dateA =
              new Date(
                a.issueDate ||
                "1970-01-01"
              ).getTime();

            const dateB =
              new Date(
                b.issueDate ||
                "1970-01-01"
              ).getTime();

            return (
              dateB - dateA
            );

          }
        )
        .slice(0, 5);

    }, [transactions]);

  // ====================================================
  // OVERDUE TRANSACTIONS
  // ====================================================

  const overdueTransactions =
    useMemo(() => {

      return transactions
        .filter(
          (transaction) =>
            getTransactionStatus(
              transaction
            ) === "Overdue"
        )
        .sort(
          (a, b) => {

            const dateA =
              new Date(
                a.dueDate ||
                "9999-12-31"
              ).getTime();

            const dateB =
              new Date(
                b.dueDate ||
                "9999-12-31"
              ).getTime();

            return (
              dateA - dateB
            );

          }
        )
        .slice(0, 5);

    }, [
      transactions,
      today,
    ]);

  // ====================================================
  // LOADING
  // ====================================================

  const dashboardLoading =
    loadingBooks ||
    loadingMembers ||
    loadingTransactions;

  // ====================================================
  // NAVIGATION CLASS
  // ====================================================

  const navigationClass = ({
    isActive,
  }) =>
    isActive
      ? "active"
      : "";

  // ====================================================
  // DASHBOARD
  // ====================================================

  return (

    <div className="app">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="sidebar">

        {/* BRAND */}

        <div className="logo">

          <div className="logo-icon">
            G
          </div>

          <div>

            <h2>
              Gwadar
            </h2>

            <span>
              Digital Library
            </span>

            <small>
              گوادر ڈیجیٹل لائبریری
            </small>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav>

          <NavLink
            to="/"
            end
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ◈
            </span>

            Dashboard

          </NavLink>

          <NavLink
            to="/books"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ▣
            </span>

            Books

          </NavLink>

          <NavLink
            to="/members"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ♙
            </span>

            Members

          </NavLink>

          <NavLink
            to="/categories"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ▦
            </span>

            Categories

          </NavLink>

          <NavLink
            to="/issue-books"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ↗
            </span>

            Issue Books

          </NavLink>

          <NavLink
            to="/returns"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ↙
            </span>

            Returns

          </NavLink>

          <NavLink
            to="/reports"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ▤
            </span>

            Reports

          </NavLink>

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <NavLink
            to="/settings"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ⚙
            </span>

            Settings

          </NavLink>

          <NavLink
            to="/logout"
            className={
              navigationClass
            }
          >

            <span className="nav-icon">
              ⇥
            </span>

            Logout

          </NavLink>

        </div>

        {/* LOCATION */}

        <div className="library-location">

          <div className="location-icon">
            ●
          </div>

          <div>

            <strong>
              Gwadar, Balochistan
            </strong>

            <small>
              Pakistan
            </small>

          </div>

        </div>

      </aside>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="main-content">

        {/* =================================================
            TOP BAR
        ================================================= */}

        <header className="topbar">

          <div>

            <div className="breadcrumb">

              Gwadar Digital Library

              <span>
                /
              </span>

              Dashboard

            </div>

            <h1>
              Library Dashboard
            </h1>

            <p>
              Welcome back, Administrator
            </p>

          </div>

          {/* ADMIN PROFILE */}

          <div className="admin-profile">

            <div className="avatar">
              A
            </div>

            <div>

              <strong>
                Administrator
              </strong>

              <small>
                Library Admin
              </small>

            </div>

          </div>

        </header>

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {(booksError ||
          membersError ||
          transactionsError) && (

          <div
            style={{
              margin:
                "20px 30px 0",
              padding:
                "12px 15px",
              border:
                "1px solid #fecaca",
              borderRadius:
                "8px",
              background:
                "#fef2f2",
              color:
                "#b91c1c",
              fontSize:
                "13px",
            }}
          >

            {booksError && (
              <div>
                {booksError}
              </div>
            )}

            {membersError && (
              <div>
                {membersError}
              </div>
            )}

            {transactionsError && (
              <div>
                {transactionsError}
              </div>
            )}

          </div>

        )}

        {/* =================================================
            WELCOME BANNER
        ================================================= */}

        <section className="welcome-banner">

          <div className="welcome-content">

            <span className="welcome-label">
              GWADAR DIGITAL LIBRARY
            </span>

            <h2>
              Welcome to Your Library
            </h2>

            <p>
              Manage books, members and
              library activities from one
              place.
            </p>

          </div>

          <div className="welcome-decoration">

            <div className="sun">
              ☀
            </div>

            <div className="wave">
              ~ ~ ~
            </div>

          </div>

        </section>

        {/* =================================================
            MAIN STATISTICS
        ================================================= */}

        <section className="stats-grid">

          {/* TOTAL BOOKS */}

          <div className="stat-card">

            <div className="stat-icon blue">
              ▣
            </div>

            <div>

              <p>
                Total Books
              </p>

              <h2>
                {dashboardLoading
                  ? "..."
                  : statistics.totalBooks}
              </h2>

            </div>

          </div>

          {/* MEMBERS */}

          <div className="stat-card">

            <div className="stat-icon green">
              ♙
            </div>

            <div>

              <p>
                Total Members
              </p>

              <h2>
                {dashboardLoading
                  ? "..."
                  : statistics.totalMembers}
              </h2>

            </div>

          </div>

          {/* ISSUED */}

          <div className="stat-card">

            <div className="stat-icon orange">
              ↗
            </div>

            <div>

              <p>
                Currently Issued
              </p>

              <h2>
                {dashboardLoading
                  ? "..."
                  : statistics.issued}
              </h2>

            </div>

          </div>

          {/* OVERDUE */}

          <div className="stat-card">

            <div className="stat-icon red">
              !
            </div>

            <div>

              <p>
                Overdue Books
              </p>

              <h2>
                {dashboardLoading
                  ? "..."
                  : statistics.overdue}
              </h2>

            </div>

          </div>

        </section>

        {/* =================================================
            INVENTORY SUMMARY
        ================================================= */}

        <section
          className="dashboard-grid"
          style={{
            marginTop:
              "25px",
          }}
        >

          {/* INVENTORY */}

          <div className="panel">

            <div className="panel-header">

              <div>

                <h2>
                  Library Inventory
                </h2>

                <p>
                  Current collection overview
                </p>

              </div>

              <Link
                to="/books"
                className="view-all"
              >
                Manage Books
              </Link>

            </div>

            <div
              style={{
                padding:
                  "25px",
              }}
            >

              <DashboardRow
                label="Book Titles"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.totalBooks
                }
              />

              <DashboardRow
                label="Total Copies"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.totalCopies
                }
              />

              <DashboardRow
                label="Available Copies"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.availableCopies
                }
                valueColor="#16a34a"
              />

              <DashboardRow
                label="Borrowed Copies"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.borrowedCopies
                }
                valueColor="#c88919"
                last
              />

            </div>

          </div>

          {/* CIRCULATION */}

          <div className="panel">

            <div className="panel-header">

              <div>

                <h2>
                  Circulation Summary
                </h2>

                <p>
                  Current book circulation
                </p>

              </div>

              <Link
                to="/issue-books"
                className="view-all"
              >
                Manage
              </Link>

            </div>

            <div
              style={{
                padding:
                  "25px",
              }}
            >

              <DashboardRow
                label="Currently Issued"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.issued
                }
                valueColor="#2563eb"
              />

              <DashboardRow
                label="Overdue"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.overdue
                }
                valueColor="#dc2626"
              />

              <DashboardRow
                label="Returned"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.returned
                }
                valueColor="#16865a"
              />

              <DashboardRow
                label="Total Transactions"
                value={
                  dashboardLoading
                    ? "..."
                    : statistics.totalTransactions
                }
                last
              />

            </div>

          </div>

        </section>

        {/* =================================================
            RECENT TRANSACTIONS + QUICK ACTIONS
        ================================================= */}

        <section
          className="dashboard-grid"
          style={{
            marginTop:
              "25px",
          }}
        >

          {/* RECENT TRANSACTIONS */}

          <div className="panel transactions">

            <div className="panel-header">

              <div>

                <h2>
                  Recent Transactions
                </h2>

                <p>
                  Latest library activity
                </p>

              </div>

              <Link
                to="/reports"
                className="view-all"
              >
                View All
              </Link>

            </div>

            <div className="table-container">

              {loadingTransactions ? (

                <div
                  style={{
                    padding:
                      "40px",
                    textAlign:
                      "center",
                    color:
                      "#6b7280",
                  }}
                >
                  Loading transactions...
                </div>

              ) : recentTransactions.length ===
                0 ? (

                <div
                  style={{
                    padding:
                      "40px",
                    textAlign:
                      "center",
                    color:
                      "#6b7280",
                  }}
                >

                  <div
                    style={{
                      fontSize:
                        "32px",
                      marginBottom:
                        "10px",
                    }}
                  >
                    ▤
                  </div>

                  <strong>
                    No transactions yet
                  </strong>

                  <p
                    style={{
                      margin:
                        "7px 0 0",
                      fontSize:
                        "12px",
                    }}
                  >
                    Issued books will appear
                    here.
                  </p>

                </div>

              ) : (

                <table>

                  <thead>

                    <tr>

                      <th>
                        Member
                      </th>

                      <th>
                        Book
                      </th>

                      <th>
                        Issue Date
                      </th>

                      <th>
                        Status
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {recentTransactions.map(
                      (transaction) => {

                        const status =
                          getTransactionStatus(
                            transaction
                          );

                        return (

                          <tr
                            key={
                              transaction.id
                            }
                          >

                            <td>

                              <strong>
                                {
                                  transaction.memberName ||
                                  "Unknown Member"
                                }
                              </strong>

                              {transaction.memberId && (

                                <small
                                  style={{
                                    display:
                                      "block",
                                    color:
                                      "#6b7280",
                                    marginTop:
                                      "3px",
                                  }}
                                >
                                  ID:{" "}
                                  {
                                    transaction.memberId
                                  }
                                </small>

                              )}

                            </td>

                            <td>

                              <strong>
                                {
                                  transaction.bookTitle ||
                                  "Unknown Book"
                                }
                              </strong>

                            </td>

                            <td>
                              {
                                transaction.issueDate ||
                                "-"
                              }
                            </td>

                            <td>

                              <span
                                className={`status ${getStatusClass(
                                  status
                                )}`}
                              >
                                {status}
                              </span>

                            </td>

                          </tr>

                        );

                      }
                    )}

                  </tbody>

                </table>

              )}

            </div>

          </div>

          {/* QUICK ACTIONS */}

          <div className="panel quick-actions">

            <div className="panel-header">

              <div>

                <h2>
                  Quick Actions
                </h2>

                <p>
                  Common library operations
                </p>

              </div>

            </div>

            <Link
              to="/books"
              className="action-button"
            >

              <span>
                +
              </span>

              Add New Book

            </Link>

            <Link
              to="/members"
              className="action-button"
            >

              <span>
                +
              </span>

              Add Member

            </Link>

            <Link
              to="/issue-books"
              className="action-button"
            >

              <span>
                ↗
              </span>

              Issue Book

            </Link>

            <Link
              to="/returns"
              className="action-button"
            >

              <span>
                ↙
              </span>

              Return Book

            </Link>

            <Link
              to="/reports"
              className="action-button"
            >

              <span>
                ▤
              </span>

              View Reports

            </Link>

          </div>

        </section>

        {/* =================================================
            OVERDUE BOOKS
        ================================================= */}

        <section
          className="panel"
          style={{
            marginTop:
              "25px",
          }}
        >

          <div className="panel-header">

            <div>

              <h2>
                Overdue Books
              </h2>

              <p>
                Books that have passed their
                due date.
              </p>

            </div>

            <Link
              to="/issue-books"
              className="view-all"
            >
              Manage Returns
            </Link>

          </div>

          {loadingTransactions ? (

            <div
              style={{
                padding:
                  "40px",
                textAlign:
                  "center",
                color:
                  "#6b7280",
              }}
            >
              Checking overdue books...
            </div>

          ) : overdueTransactions.length ===
            0 ? (

            <div
              style={{
                padding:
                  "40px",
                textAlign:
                  "center",
                color:
                  "#6b7280",
              }}
            >

              <div
                style={{
                  fontSize:
                    "30px",
                  marginBottom:
                    "10px",
                }}
              >
                ✓
              </div>

              <strong>
                No overdue books
              </strong>

              <p
                style={{
                  margin:
                    "7px 0 0",
                  fontSize:
                    "12px",
                }}
              >
                All currently issued books
                are within their due dates.
              </p>

            </div>

          ) : (

            <div className="table-container">

              <table>

                <thead>

                  <tr>

                    <th>
                      Member
                    </th>

                    <th>
                      Book
                    </th>

                    <th>
                      Due Date
                    </th>

                    <th>
                      Status
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {overdueTransactions.map(
                    (transaction) => (

                      <tr
                        key={
                          transaction.id
                        }
                      >

                        <td>

                          <strong>
                            {
                              transaction.memberName ||
                              "Unknown Member"
                            }
                          </strong>

                          {transaction.memberId && (

                            <small
                              style={{
                                display:
                                  "block",
                                marginTop:
                                  "3px",
                                color:
                                  "#6b7280",
                              }}
                            >
                              ID:{" "}
                              {
                                transaction.memberId
                              }
                            </small>

                          )}

                        </td>

                        <td>

                          <strong>
                            {
                              transaction.bookTitle ||
                              "Unknown Book"
                            }
                          </strong>

                        </td>

                        <td>

                          <strong
                            style={{
                              color:
                                "#dc2626",
                            }}
                          >
                            {
                              transaction.dueDate ||
                              "-"
                            }
                          </strong>

                        </td>

                        <td>

                          <span
                            className="status overdue"
                          >
                            Overdue
                          </span>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

// ======================================================
// DASHBOARD ROW
// ======================================================

function DashboardRow({
  label,
  value,
  valueColor,
  last = false,
}) {

  return (

    <div
      style={{
        display:
          "flex",
        justifyContent:
          "space-between",
        alignItems:
          "center",
        padding:
          "15px 0",
        borderBottom:
          last
            ? "none"
            : "1px solid #eee",
      }}
    >

      <span>
        {label}
      </span>

      <strong
        style={{
          color:
            valueColor ||
            "var(--text-dark)",
        }}
      >
        {value}
      </strong>

    </div>

  );
}

// ======================================================
// APP ROUTES
// ======================================================

function App() {

  return (

    <Routes>

      {/* DASHBOARD */}

      <Route
        path="/"
        element={
          <Dashboard />
        }
      />

      {/* BOOKS */}

      <Route
        path="/books"
        element={
          <Books />
        }
      />

      {/* MEMBERS */}

      <Route
        path="/members"
        element={
          <Members />
        }
      />

      {/* CATEGORIES */}

      <Route
        path="/categories"
        element={
          <Categories />
        }
      />

      {/* ISSUE BOOKS */}

      <Route
        path="/issue-books"
        element={
          <IssueBooks />
        }
      />

      {/* RETURNS */}

      <Route
        path="/returns"
        element={
          <IssueBooks />
        }
      />

      {/* REPORTS */}

      <Route
        path="/reports"
        element={
          <Reports />
        }
      />

      {/* SETTINGS */}

      <Route
        path="/settings"
        element={
          <Settings />
        }
      />

      {/* LOGOUT */}

      <Route
        path="/logout"
        element={

          <main className="main-content">

            <header className="topbar">

              <div>

                <div className="breadcrumb">

                  Gwadar Digital Library

                  <span>
                    /
                  </span>

                  Logout

                </div>

                <h1>
                  Logout
                </h1>

                <p>
                  Logout functionality will
                  be added later.
                </p>

              </div>

            </header>

          </main>

        }
      />

      {/* FALLBACK */}

      <Route
        path="*"
        element={

          <main
            className="main-content"
            style={{
              padding:
                "40px",
            }}
          >

            <div
              className="panel"
              style={{
                padding:
                  "40px",
                textAlign:
                  "center",
              }}
            >

              <h1>
                404
              </h1>

              <p>
                Page not found.
              </p>

              <Link
                to="/"
                className="action-button"
                style={{
                  display:
                    "inline-flex",
                  marginTop:
                    "20px",
                  padding:
                    "12px 20px",
                }}
              >
                Go to Dashboard
              </Link>

            </div>

          </main>

        }
      />

    </Routes>

  );
}

export default App;
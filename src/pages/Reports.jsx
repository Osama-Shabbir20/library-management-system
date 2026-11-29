import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../services/firebase";

// ======================================================
// REPORTS PAGE
// ======================================================

function Reports() {
  // ====================================================
  // STATE
  // ====================================================

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingTransactions, setLoadingTransactions] =
    useState(true);

  const [booksError, setBooksError] = useState("");
  const [membersError, setMembersError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("Newest");

  // ====================================================
  // DATE HELPERS
  // ====================================================

  /**
   * Returns today's date in YYYY-MM-DD format.
   *
   * Using local date components avoids problems caused
   * by UTC conversion around midnight.
   */
  const getToday = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  /**
   * Returns YYYY-MM-DD for a date N days ago.
   */
  const getDateDaysAgo = (days) => {
    const date = new Date();

    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Calculate once per render.
  const today = getToday();

  // ====================================================
  // LOAD BOOKS
  // ====================================================

  useEffect(() => {
    const booksRef = collection(db, "books");

    const unsubscribe = onSnapshot(
      booksRef,
      (snapshot) => {
        const booksData = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setBooks(booksData);
        setLoadingBooks(false);
        setBooksError("");
      },
      (error) => {
        console.error("Reports - books error:", error);

        setBooksError(
          "Unable to load books. Please check your Firebase connection."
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
    const membersRef = collection(db, "members");

    const unsubscribe = onSnapshot(
      membersRef,
      (snapshot) => {
        const membersData = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setMembers(membersData);
        setLoadingMembers(false);
        setMembersError("");
      },
      (error) => {
        console.error("Reports - members error:", error);

        setMembersError(
          "Unable to load members. Please check your Firebase connection."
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
    const issuedBooksRef = collection(db, "issuedBooks");

    const unsubscribe = onSnapshot(
      issuedBooksRef,
      (snapshot) => {
        const transactionData = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setTransactions(transactionData);
        setLoadingTransactions(false);
        setTransactionsError("");
      },
      (error) => {
        console.error(
          "Reports - transactions error:",
          error
        );

        setTransactionsError(
          "Unable to load transaction history. Please check your Firebase connection."
        );

        setLoadingTransactions(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ====================================================
  // TRANSACTION STATUS
  // ====================================================

  const getTransactionStatus = (transaction) => {
    if (transaction?.status === "Returned") {
      return "Returned";
    }

    if (
      transaction?.status === "Issued" &&
      transaction?.dueDate &&
      transaction.dueDate < today
    ) {
      return "Overdue";
    }

    return "Issued";
  };

  // ====================================================
  // STATUS COUNTS
  // ====================================================

  const transactionStats = useMemo(() => {
    let issued = 0;
    let overdue = 0;
    let returned = 0;

    transactions.forEach((transaction) => {
      const status = getTransactionStatus(transaction);

      if (status === "Issued") {
        issued++;
      }

      if (status === "Overdue") {
        overdue++;
      }

      if (status === "Returned") {
        returned++;
      }
    });

    return {
      all: transactions.length,
      issued,
      overdue,
      returned,
    };
  }, [transactions, today]);

  // ====================================================
  // INVENTORY STATISTICS
  // ====================================================

  const inventoryStats = useMemo(() => {
    let totalBooks = books.length;
    let totalCopies = 0;
    let availableCopies = 0;

    books.forEach((book) => {
      const quantity = Math.max(
        Number(book.quantity ?? 0),
        0
      );

      const available = Math.max(
        Number(
          book.availableQuantity ??
            book.quantity ??
            0
        ),
        0
      );

      totalCopies += quantity;

      availableCopies += Math.min(
        available,
        quantity || available
      );
    });

    const borrowedCopies = Math.max(
      totalCopies - availableCopies,
      0
    );

    return {
      totalBooks,
      totalCopies,
      availableCopies,
      borrowedCopies,
    };
  }, [books]);

  // ====================================================
  // GENERAL STATISTICS
  // ====================================================

  const statistics = useMemo(() => {
    return {
      totalBooks: inventoryStats.totalBooks,

      totalMembers: members.length,

      totalTransactions:
        transactionStats.all,

      issued: transactionStats.issued,

      overdue: transactionStats.overdue,

      returned: transactionStats.returned,

      totalCopies:
        inventoryStats.totalCopies,

      availableCopies:
        inventoryStats.availableCopies,

      borrowedCopies:
        inventoryStats.borrowedCopies,
    };
  }, [
    inventoryStats,
    members.length,
    transactionStats,
  ]);

  // ====================================================
  // FILTER TRANSACTIONS
  // ====================================================

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // ----------------------------------------------
    // SEARCH
    // ----------------------------------------------

    const search = searchTerm
      .trim()
      .toLowerCase();

    if (search) {
      result = result.filter((transaction) => {
        const memberName = String(
          transaction.memberName || ""
        ).toLowerCase();

        const memberId = String(
          transaction.memberId || ""
        ).toLowerCase();

        const bookTitle = String(
          transaction.bookTitle || ""
        ).toLowerCase();

        const bookId = String(
          transaction.bookId || ""
        ).toLowerCase();

        return (
          memberName.includes(search) ||
          memberId.includes(search) ||
          bookTitle.includes(search) ||
          bookId.includes(search)
        );
      });
    }

    // ----------------------------------------------
    // STATUS
    // ----------------------------------------------

    if (statusFilter !== "All") {
      result = result.filter(
        (transaction) =>
          getTransactionStatus(transaction) ===
          statusFilter
      );
    }

    // ----------------------------------------------
    // DATE FILTER
    // ----------------------------------------------

    if (dateFilter !== "All") {
      let startDate = null;

      if (dateFilter === "Today") {
        startDate = today;
      }

      if (dateFilter === "7 Days") {
        startDate = getDateDaysAgo(7);
      }

      if (dateFilter === "30 Days") {
        startDate = getDateDaysAgo(30);
      }

      if (startDate) {
        result = result.filter((transaction) => {
          const issueDate =
            transaction.issueDate || "";

          return (
            issueDate >= startDate &&
            issueDate <= today
          );
        });
      }
    }

    // ----------------------------------------------
    // SORT
    // ----------------------------------------------

    result.sort((a, b) => {
      const dateA = String(
        a.issueDate || "1970-01-01"
      );

      const dateB = String(
        b.issueDate || "1970-01-01"
      );

      if (sortOrder === "Oldest") {
        return dateA.localeCompare(dateB);
      }

      return dateB.localeCompare(dateA);
    });

    return result;
  }, [
    transactions,
    searchTerm,
    statusFilter,
    dateFilter,
    sortOrder,
    today,
  ]);

  // ====================================================
  // FILTER ACTIVE CHECK
  // ====================================================

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    statusFilter !== "All" ||
    dateFilter !== "All" ||
    sortOrder !== "Newest";

  // ====================================================
  // CLEAR FILTERS
  // ====================================================

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateFilter("All");
    setSortOrder("Newest");
  };

  // ====================================================
  // CSV ESCAPE
  // ====================================================

  const escapeCSV = (value) => {
    const stringValue = String(value ?? "");

    return `"${stringValue.replace(
      /"/g,
      '""'
    )}"`;
  };

  // ====================================================
  // EXPORT CSV
  // ====================================================

  const exportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert(
        "There are no transactions to export."
      );

      return;
    }

    const headers = [
      "Member Name",
      "Member ID",
      "Book Title",
      "Book ID",
      "Issue Date",
      "Due Date",
      "Return Date",
      "Status",
    ];

    const rows = filteredTransactions.map(
      (transaction) => [
        transaction.memberName || "",
        transaction.memberId || "",
        transaction.bookTitle || "",
        transaction.bookId || "",
        transaction.issueDate || "",
        transaction.dueDate || "",
        transaction.returnDate || "",
        getTransactionStatus(transaction),
      ]
    );

    const csvString = [headers, ...rows]
      .map((row) =>
        row.map(escapeCSV).join(",")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csvString],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      `gwadar-library-report-${today}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ====================================================
  // PRINT REPORT
  // ====================================================

  const printReport = () => {
    window.print();
  };

  // ====================================================
  // LOADING
  // ====================================================

  const isLoading =
    loadingBooks ||
    loadingMembers ||
    loadingTransactions;

  // ====================================================
  // ERROR
  // ====================================================

  const hasError =
    booksError ||
    membersError ||
    transactionsError;

  // ====================================================
  // PAGE UI
  // ====================================================

  return (
    <main className="main-content reports-page">

      {/* ==================================================
          TOP BAR
      ================================================== */}

      <header className="topbar">
        <div>
          <div
            className="breadcrumb"
            style={{
              marginBottom: "5px",
              color: "#6b7d8b",
              fontSize: "12px",
            }}
          >
            Gwadar Digital Library

            <span
              style={{
                margin: "0 8px",
              }}
            >
              /
            </span>

            Reports
          </div>

          <h1>
            Library Reports
          </h1>

          <p>
            Analyze library activity,
            books, members and transactions.
          </p>
        </div>

        {/* HEADER ACTIONS */}

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={printReport}
            style={secondaryButtonStyle}
          >
            Print Report
          </button>

          <button
            type="button"
            onClick={exportCSV}
            disabled={
              filteredTransactions.length === 0
            }
            style={{
              ...primaryButtonStyle,
              opacity:
                filteredTransactions.length === 0
                  ? 0.6
                  : 1,
              cursor:
                filteredTransactions.length === 0
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            Export CSV
          </button>
        </div>
      </header>

      {/* ==================================================
          REPORT CONTENT
      ================================================== */}

      <section
        style={{
          paddingBottom: "40px",
        }}
      >

        {/* ==================================================
            ERROR MESSAGE
        ================================================== */}

        {hasError && (
          <div
            style={{
              marginBottom: "20px",
              padding: "14px 16px",
              borderRadius: "8px",
              border:
                "1px solid #fecaca",
              background: "#fef2f2",
              color: "#b91c1c",
              fontSize: "13px",
            }}
          >
            <strong>
              Some report data could not be loaded.
            </strong>

            {booksError && (
              <div>{booksError}</div>
            )}

            {membersError && (
              <div>{membersError}</div>
            )}

            {transactionsError && (
              <div>{transactionsError}</div>
            )}
          </div>
        )}

        {/* ==================================================
            REPORT BANNER
        ================================================== */}

        <div
          className="library-banner"
          style={{
            marginBottom: "22px",
          }}
        >
          <div>
            <h1>
              Library Activity Report
            </h1>

            <p>
              A complete overview of your
              library's current circulation
              activity.
            </p>

            <span className="urdu">
              گوادر ڈیجیٹل لائبریری
            </span>
          </div>
        </div>

        {/* ==================================================
            PRIMARY STATISTICS
        ================================================== */}

        <div className="stats-grid">

          {/* TOTAL BOOKS */}

          <div className="stat-card">
            <div className="stat-icon blue">
              ▣
            </div>

            <div>
              <p>Total Books</p>

              <h2>
                {isLoading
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
              <p>Total Members</p>

              <h2>
                {isLoading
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
              <p>Currently Issued</p>

              <h2>
                {isLoading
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
              <p>Overdue Books</p>

              <h2>
                {isLoading
                  ? "..."
                  : statistics.overdue}
              </h2>
            </div>
          </div>
        </div>

        {/* ==================================================
            SECONDARY STATISTICS
        ================================================== */}

        <div
          className="report-secondary-grid"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, 1fr)",
            gap: "18px",
            marginBottom: "22px",
          }}
        >

          {/* TRANSACTIONS */}

          <div
            className="panel"
            style={{
              padding: "22px",
            }}
          >
            <p
              style={secondaryStatLabel}
            >
              Total Transactions
            </p>

            <h2
              style={{
                ...secondaryStatValue,
                color: "#123b5d",
              }}
            >
              {isLoading
                ? "..."
                : statistics.totalTransactions}
            </h2>
          </div>

          {/* RETURNED */}

          <div
            className="panel"
            style={{
              padding: "22px",
            }}
          >
            <p
              style={secondaryStatLabel}
            >
              Returned Books
            </p>

            <h2
              style={{
                ...secondaryStatValue,
                color: "#16865a",
              }}
            >
              {isLoading
                ? "..."
                : statistics.returned}
            </h2>
          </div>

          {/* AVAILABLE */}

          <div
            className="panel"
            style={{
              padding: "22px",
            }}
          >
            <p
              style={secondaryStatLabel}
            >
              Available Copies
            </p>

            <h2
              style={{
                ...secondaryStatValue,
                color: "#246fa8",
              }}
            >
              {isLoading
                ? "..."
                : statistics.availableCopies}
            </h2>
          </div>
        </div>

        {/* ==================================================
            INVENTORY SUMMARY
        ================================================== */}

        <div
          className="panel"
          style={{
            marginBottom: "22px",
          }}
        >
          <div className="panel-header">
            <div>
              <h2>
                Inventory Summary
              </h2>

              <p>
                Current book copy availability.
              </p>
            </div>
          </div>

          <div
            className="inventory-summary-grid"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(3, 1fr)",
              gap: "20px",
              padding: "22px",
            }}
          >

            {/* TOTAL */}

            <div>
              <p
                style={inventoryLabelStyle}
              >
                Total Copies
              </p>

              <strong
                style={{
                  fontSize: "22px",
                  color: "#123b5d",
                }}
              >
                {isLoading
                  ? "..."
                  : statistics.totalCopies}
              </strong>
            </div>

            {/* AVAILABLE */}

            <div>
              <p
                style={inventoryLabelStyle}
              >
                Available Copies
              </p>

              <strong
                style={{
                  fontSize: "22px",
                  color: "#16865a",
                }}
              >
                {isLoading
                  ? "..."
                  : statistics.availableCopies}
              </strong>
            </div>

            {/* BORROWED */}

            <div>
              <p
                style={inventoryLabelStyle}
              >
                Borrowed Copies
              </p>

              <strong
                style={{
                  fontSize: "22px",
                  color: "#c88919",
                }}
              >
                {isLoading
                  ? "..."
                  : statistics.borrowedCopies}
              </strong>
            </div>
          </div>
        </div>

        {/* ==================================================
            TRANSACTION FILTERS
        ================================================== */}

        <div
          className="panel"
          style={{
            marginBottom: "22px",
          }}
        >
          <div className="panel-header">
            <div>
              <h2>
                Transaction Reports
              </h2>

              <p>
                Search and filter library
                transactions.
              </p>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                style={{
                  padding: "8px 13px",
                  border:
                    "1px solid #dbe3e8",
                  borderRadius: "7px",
                  background: "white",
                  color: "#176b87",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

          <div
            className="report-filter-grid"
            style={{
              padding: "20px",
              display: "grid",
              gridTemplateColumns:
                "minmax(220px, 2fr) repeat(3, 1fr)",
              gap: "14px",
            }}
          >

            {/* SEARCH */}

            <div>
              <label
                style={filterLabelStyle}
              >
                Search
              </label>

              <input
                type="search"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target.value
                  )
                }
                placeholder="Search member, ID or book..."
                style={filterInputStyle}
              />
            </div>

            {/* STATUS */}

            <div>
              <label
                style={filterLabelStyle}
              >
                Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                style={filterInputStyle}
              >
                <option value="All">
                  All Statuses
                </option>

                <option value="Issued">
                  Issued
                </option>

                <option value="Overdue">
                  Overdue
                </option>

                <option value="Returned">
                  Returned
                </option>
              </select>
            </div>

            {/* PERIOD */}

            <div>
              <label
                style={filterLabelStyle}
              >
                Period
              </label>

              <select
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(
                    e.target.value
                  )
                }
                style={filterInputStyle}
              >
                <option value="All">
                  All Dates
                </option>

                <option value="Today">
                  Today
                </option>

                <option value="7 Days">
                  Last 7 Days
                </option>

                <option value="30 Days">
                  Last 30 Days
                </option>
              </select>
            </div>

            {/* SORT */}

            <div>
              <label
                style={filterLabelStyle}
              >
                Sort
              </label>

              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(
                    e.target.value
                  )
                }
                style={filterInputStyle}
              >
                <option value="Newest">
                  Newest First
                </option>

                <option value="Oldest">
                  Oldest First
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* ==================================================
            TRANSACTION TABLE
        ================================================== */}

        <div className="panel">

          <div className="panel-header">
            <div>
              <h2>
                Transaction History
              </h2>

              <p>
                Showing{" "}
                <strong>
                  {
                    filteredTransactions.length
                  }
                </strong>{" "}
                of{" "}
                <strong>
                  {transactions.length}
                </strong>{" "}
                records.
              </p>
            </div>

            <span
              style={{
                padding: "7px 12px",
                borderRadius: "20px",
                background: "#eff6ff",
                color: "#246fa8",
                fontSize: "12px",
                fontWeight: "700",
              }}
            >
              {
                filteredTransactions.length
              }{" "}
              Records
            </span>
          </div>

          {/* LOADING */}

          {loadingTransactions ? (
            <div
              style={{
                padding: "55px",
                textAlign: "center",
                color: "#6b7d8b",
              }}
            >
              <div
                style={{
                  fontSize: "25px",
                  marginBottom: "10px",
                }}
              >
                Loading...
              </div>

              Loading transaction
              history...
            </div>
          ) : filteredTransactions.length ===
            0 ? (
            <div
              style={{
                padding: "55px 20px",
                textAlign: "center",
                color: "#6b7d8b",
              }}
            >
              <div
                style={{
                  fontSize: "42px",
                  marginBottom: "12px",
                }}
              >
                ▤
              </div>

              <h3
                style={{
                  margin: "0 0 7px",
                  color: "#374151",
                }}
              >
                No Transactions Found
              </h3>

              <p
                style={{
                  margin: 0,
                }}
              >
                {transactions.length === 0
                  ? "Issued books will appear here after the first transaction."
                  : "Try changing your search or filters."}
              </p>

              {transactions.length > 0 &&
                hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    style={{
                      marginTop: "15px",
                      padding: "9px 15px",
                      border:
                        "1px solid #dbe3e8",
                      borderRadius: "7px",
                      background: "white",
                      color: "#176b87",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    Clear Filters
                  </button>
                )}
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Book</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map(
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

                          {/* MEMBER */}

                          <td>
                            <strong>
                              {transaction.memberName ||
                                "Unknown Member"}
                            </strong>

                            {transaction.memberId && (
                              <small
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "3px",
                                  color:
                                    "#6b7d8b",
                                }}
                              >
                                ID:{" "}
                                {
                                  transaction.memberId
                                }
                              </small>
                            )}
                          </td>

                          {/* BOOK */}

                          <td>
                            <strong>
                              {transaction.bookTitle ||
                                "Unknown Book"}
                            </strong>

                            {transaction.bookId && (
                              <small
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "3px",
                                  color:
                                    "#6b7d8b",
                                }}
                              >
                                Book ID:{" "}
                                {
                                  transaction.bookId
                                }
                              </small>
                            )}
                          </td>

                          {/* ISSUE DATE */}

                          <td>
                            {transaction.issueDate ||
                              "-"}
                          </td>

                          {/* DUE DATE */}

                          <td>
                            {transaction.dueDate ||
                              "-"}
                          </td>

                          {/* RETURN DATE */}

                          <td>
                            {transaction.returnDate ||
                              "-"}
                          </td>

                          {/* STATUS */}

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
            </div>
          )}
        </div>
      </section>

      {/* ==================================================
          PRINT STYLES
      ================================================== */}

      <style>
        {`
          @media print {

            .sidebar,
            .topbar button,
            .reports-page .topbar,
            .reports-page .panel-header button,
            .reports-page input,
            .reports-page select {
              display: none !important;
            }

            .main-content {
              margin-left: 0 !important;
              width: 100% !important;
              padding: 20px !important;
              background: white !important;
            }

            .library-banner {
              box-shadow: none !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            .panel,
            .stat-card {
              box-shadow: none !important;
              break-inside: avoid;
            }

            .report-filter-grid {
              display: none !important;
            }

            body {
              background: white !important;
            }

            table {
              font-size: 11px !important;
            }

            table th,
            table td {
              padding: 8px !important;
            }
          }

          @media (max-width: 1000px) {

            .report-filter-grid {
              grid-template-columns:
                repeat(2, 1fr) !important;
            }

            .report-filter-grid > div:first-child {
              grid-column: span 2;
            }

            .report-secondary-grid,
            .inventory-summary-grid {
              grid-template-columns:
                repeat(2, 1fr) !important;
            }
          }

          @media (max-width: 650px) {

            .report-filter-grid {
              grid-template-columns:
                1fr !important;
            }

            .report-filter-grid > div:first-child {
              grid-column: span 1;
            }

            .report-secondary-grid,
            .inventory-summary-grid {
              grid-template-columns:
                1fr !important;
            }
          }
        `}
      </style>
    </main>
  );
}

// ======================================================
// STATUS CLASS
// ======================================================

const getStatusClass = (status) => {
  if (status === "Returned") {
    return "returned";
  }

  if (status === "Overdue") {
    return "overdue";
  }

  return "issued";
};

// ======================================================
// BUTTON STYLES
// ======================================================

const primaryButtonStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "8px",
  background:
    "linear-gradient(135deg, #176b87, #1f8a9e)",
  color: "white",
  fontWeight: "600",
  cursor: "pointer",
};

const secondaryButtonStyle = {
  padding: "10px 15px",
  border: "1px solid #dbe3e8",
  borderRadius: "8px",
  background: "white",
  color: "#176b87",
  fontWeight: "600",
  cursor: "pointer",
};

// ======================================================
// SECONDARY STAT STYLES
// ======================================================

const secondaryStatLabel = {
  margin: "0 0 8px",
  color: "#6b7d8b",
  fontSize: "12px",
  fontWeight: "600",
};

const secondaryStatValue = {
  margin: 0,
  fontSize: "25px",
};

// ======================================================
// INVENTORY LABEL
// ======================================================

const inventoryLabelStyle = {
  margin: "0 0 6px",
  color: "#6b7d8b",
  fontSize: "12px",
};

// ======================================================
// FILTER LABEL
// ======================================================

const filterLabelStyle = {
  display: "block",
  marginBottom: "7px",
  color: "#243746",
  fontSize: "12px",
  fontWeight: "600",
};

// ======================================================
// FILTER INPUT
// ======================================================

const filterInputStyle = {
  width: "100%",
  minHeight: "42px",
  padding: "9px 11px",
  border: "1px solid #e1e8ed",
  borderRadius: "8px",
  background: "white",
  color: "#243746",
  fontSize: "13px",
  outline: "none",
  boxSizing: "border-box",
};

// ======================================================
// EXPORT
// ======================================================

export default Reports;
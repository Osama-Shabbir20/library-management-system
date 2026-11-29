import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../services/firebase";

function IssueBooks() {
  // =========================================================
  // ROUTE
  // =========================================================

  const location = useLocation();

  const isReturnsPage =
    location.pathname === "/returns";

  // =========================================================
  // DATA
  // =========================================================

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);

  // =========================================================
  // LOADING
  // =========================================================

  const [loadingBooks, setLoadingBooks] =
    useState(true);

  const [loadingMembers, setLoadingMembers] =
    useState(true);

  const [loadingIssuedBooks, setLoadingIssuedBooks] =
    useState(true);

  const [processing, setProcessing] =
    useState(false);

  // =========================================================
  // FORM
  // =========================================================

  const [selectedBook, setSelectedBook] =
    useState("");

  const [selectedMember, setSelectedMember] =
    useState("");

  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [dueDate, setDueDate] = useState("");

  // =========================================================
  // TRANSACTION FILTERS
  // =========================================================

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState(
      isReturnsPage ? "Returned" : "All"
    );

  // =========================================================
  // UPDATE FILTER WHEN ROUTE CHANGES
  // =========================================================

  useEffect(() => {
    if (isReturnsPage) {
      setStatusFilter("Returned");
    } else {
      setStatusFilter("All");
    }

    setSearchTerm("");
  }, [isReturnsPage]);

  // =========================================================
  // CURRENT DATE
  // =========================================================

  const today = new Date()
    .toISOString()
    .split("T")[0];

  // =========================================================
  // LOAD BOOKS
  // =========================================================

  useEffect(() => {
    const booksRef = collection(db, "books");

    const unsubscribe = onSnapshot(
      booksRef,
      (snapshot) => {
        const booksData =
          snapshot.docs.map((book) => ({
            id: book.id,
            ...book.data(),
          }));

        setBooks(booksData);
        setLoadingBooks(false);
      },
      (error) => {
        console.error(
          "IssueBooks - books error:",
          error
        );

        setLoadingBooks(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =========================================================
  // LOAD MEMBERS
  // =========================================================

  useEffect(() => {
    const membersRef =
      collection(db, "members");

    const unsubscribe = onSnapshot(
      membersRef,
      (snapshot) => {
        const membersData =
          snapshot.docs.map((member) => ({
            id: member.id,
            ...member.data(),
          }));

        setMembers(membersData);
        setLoadingMembers(false);
      },
      (error) => {
        console.error(
          "IssueBooks - members error:",
          error
        );

        setLoadingMembers(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =========================================================
  // LOAD ISSUED BOOKS
  // =========================================================

  useEffect(() => {
    const issuedBooksRef =
      collection(db, "issuedBooks");

    const unsubscribe = onSnapshot(
      issuedBooksRef,
      (snapshot) => {
        const issuedBooksData =
          snapshot.docs.map((issue) => ({
            id: issue.id,
            ...issue.data(),
          }));

        setIssuedBooks(issuedBooksData);
        setLoadingIssuedBooks(false);
      },
      (error) => {
        console.error(
          "IssueBooks - issuedBooks error:",
          error
        );

        setLoadingIssuedBooks(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =========================================================
  // SELECTED BOOK
  // =========================================================

  const selectedBookData = books.find(
    (book) => book.id === selectedBook
  );

  // =========================================================
  // GET TRANSACTION STATUS
  // =========================================================

  const getTransactionStatus = (issue) => {
    if (issue.status === "Returned") {
      return "Returned";
    }

    if (
      issue.status === "Issued" &&
      issue.dueDate &&
      issue.dueDate < today
    ) {
      return "Overdue";
    }

    return "Issued";
  };

  // =========================================================
  // FILTER TRANSACTIONS
  // =========================================================

  const filteredTransactions = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return [...issuedBooks]
      .filter((issue) => {
        const status =
          getTransactionStatus(issue);

        // STATUS FILTER
        if (
          statusFilter !== "All" &&
          status !== statusFilter
        ) {
          return false;
        }

        // SEARCH FILTER
        if (!search) {
          return true;
        }

        const memberName = String(
          issue.memberName || ""
        ).toLowerCase();

        const memberId = String(
          issue.memberId || ""
        ).toLowerCase();

        const bookTitle = String(
          issue.bookTitle || ""
        ).toLowerCase();

        return (
          memberName.includes(search) ||
          memberId.includes(search) ||
          bookTitle.includes(search)
        );
      })
      .sort((a, b) => {
        const dateA = new Date(
          a.issueDate || "1970-01-01"
        );

        const dateB = new Date(
          b.issueDate || "1970-01-01"
        );

        return (
          dateB.getTime() -
          dateA.getTime()
        );
      });
  }, [
    issuedBooks,
    searchTerm,
    statusFilter,
    today,
  ]);

  // =========================================================
  // STATISTICS
  // =========================================================

  const transactionStats = useMemo(() => {
    let issued = 0;
    let overdue = 0;
    let returned = 0;

    issuedBooks.forEach((issue) => {
      const status =
        getTransactionStatus(issue);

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
      all: issuedBooks.length,
      issued,
      overdue,
      returned,
    };
  }, [issuedBooks, today]);

  // =========================================================
  // HANDLE ISSUE BOOK
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (processing) {
      return;
    }

    // -----------------------------------------
    // VALIDATION
    // -----------------------------------------

    if (!selectedMember) {
      alert("Please select a member.");
      return;
    }

    if (!selectedBook) {
      alert("Please select a book.");
      return;
    }

    if (!issueDate) {
      alert("Please select an issue date.");
      return;
    }

    if (!dueDate) {
      alert("Please select a due date.");
      return;
    }

    if (dueDate < issueDate) {
      alert(
        "Due date cannot be earlier than the issue date."
      );
      return;
    }

    // -----------------------------------------
    // FIND MEMBER
    // -----------------------------------------

    const member = members.find(
      (item) => item.id === selectedMember
    );

    // -----------------------------------------
    // FIND BOOK
    // -----------------------------------------

    const book = books.find(
      (item) => item.id === selectedBook
    );

    if (!member) {
      alert(
        "Selected member was not found."
      );
      return;
    }

    if (!book) {
      alert(
        "Selected book was not found."
      );
      return;
    }

    // -----------------------------------------
    // CHECK AVAILABLE QUANTITY
    // -----------------------------------------

    const currentQuantity = Number(
      book.availableQuantity ??
        book.quantity ??
        0
    );

    if (currentQuantity <= 0) {
      alert(
        "This book is currently unavailable."
      );
      return;
    }

    try {
      setProcessing(true);

      // ---------------------------------------
      // BOOK REFERENCE
      // ---------------------------------------

      const bookRef = doc(
        db,
        "books",
        selectedBook
      );

      // ---------------------------------------
      // NEW ISSUE REFERENCE
      // ---------------------------------------

      const issueRef = doc(
        collection(db, "issuedBooks")
      );

      // ---------------------------------------
      // FIRESTORE TRANSACTION
      // ---------------------------------------

      await runTransaction(
        db,
        async (transaction) => {
          const bookSnapshot =
            await transaction.get(bookRef);

          if (!bookSnapshot.exists()) {
            throw new Error(
              "Book no longer exists."
            );
          }

          const latestBook =
            bookSnapshot.data();

          const latestQuantity = Number(
            latestBook.availableQuantity ??
              latestBook.quantity ??
              0
          );

          if (latestQuantity <= 0) {
            throw new Error(
              "No copies of this book are currently available."
            );
          }

          // -------------------------------------
          // DECREASE AVAILABLE QUANTITY
          // -------------------------------------

          transaction.update(
            bookRef,
            {
              availableQuantity:
                latestQuantity - 1,
            }
          );

          // -------------------------------------
          // CREATE ISSUE RECORD
          // -------------------------------------

          transaction.set(
            issueRef,
            {
              memberId:
                member.memberId || "",

              memberName:
                member.name || "",

              memberDocumentId:
                member.id,

              bookId:
                selectedBook,

              bookTitle:
                book.title || "",

              issueDate:
                issueDate,

              dueDate:
                dueDate,

              returnDate:
                null,

              status:
                "Issued",

              createdAt:
                serverTimestamp(),
            }
          );
        }
      );

      // -----------------------------------------
      // SUCCESS
      // -----------------------------------------

      alert(
        `Book "${book.title}" was issued to ${
          member.name || "the member"
        }.`
      );

      // -----------------------------------------
      // CLEAR FORM
      // -----------------------------------------

      setSelectedMember("");
      setSelectedBook("");
      setDueDate("");
    } catch (error) {
      console.error(
        "Error issuing book:",
        error
      );

      alert(
        `Failed to issue book: ${
          error.message
        }`
      );
    } finally {
      setProcessing(false);
    }
  };

  // =========================================================
  // HANDLE RETURN BOOK
  // =========================================================

  const handleReturnBook = async (issue) => {
    if (processing) {
      return;
    }

    // -----------------------------------------
    // CONFIRM
    // -----------------------------------------

    const confirmReturn = window.confirm(
      `Are you sure you want to return "${issue.bookTitle}"?`
    );

    if (!confirmReturn) {
      return;
    }

    try {
      setProcessing(true);

      // -----------------------------------------
      // VALIDATE ISSUE
      // -----------------------------------------

      if (!issue.id) {
        throw new Error(
          "Issued book document ID is missing."
        );
      }

      if (!issue.bookId) {
        throw new Error(
          "Book ID is missing from this issue record."
        );
      }

      // -----------------------------------------
      // FIRESTORE REFERENCES
      // -----------------------------------------

      const issueRef = doc(
        db,
        "issuedBooks",
        issue.id
      );

      const bookRef = doc(
        db,
        "books",
        issue.bookId
      );

      // -----------------------------------------
      // FIRESTORE TRANSACTION
      // -----------------------------------------

      await runTransaction(
        db,
        async (transaction) => {
          // -------------------------------------
          // GET ISSUE
          // -------------------------------------

          const issueSnapshot =
            await transaction.get(
              issueRef
            );

          if (!issueSnapshot.exists()) {
            throw new Error(
              "Issued book record was not found."
            );
          }

          const issueData =
            issueSnapshot.data();

          // -------------------------------------
          // ALREADY RETURNED
          // -------------------------------------

          if (
            issueData.status ===
            "Returned"
          ) {
            throw new Error(
              "This book has already been returned."
            );
          }

          // -------------------------------------
          // GET BOOK
          // -------------------------------------

          const bookSnapshot =
            await transaction.get(
              bookRef
            );

          if (!bookSnapshot.exists()) {
            throw new Error(
              "The original book was not found."
            );
          }

          const bookData =
            bookSnapshot.data();

          // -------------------------------------
          // CURRENT AVAILABLE
          // -------------------------------------

          const totalQuantity =
            Number(
              bookData.quantity || 0
            );

          const currentAvailable =
            Number(
              bookData.availableQuantity ??
                0
            );

          // -------------------------------------
          // NEW AVAILABLE QUANTITY
          // -------------------------------------

          let newAvailable =
            currentAvailable + 1;

          if (
            totalQuantity > 0 &&
            newAvailable > totalQuantity
          ) {
            newAvailable =
              totalQuantity;
          }

          // -------------------------------------
          // RETURN DATE
          // -------------------------------------

          const returnDate =
            new Date()
              .toISOString()
              .split("T")[0];

          // -------------------------------------
          // UPDATE BOOK
          // -------------------------------------

          transaction.update(
            bookRef,
            {
              availableQuantity:
                newAvailable,
            }
          );

          // -------------------------------------
          // UPDATE ISSUE
          // -------------------------------------

          transaction.update(
            issueRef,
            {
              status:
                "Returned",

              returnDate:
                returnDate,

              returnedAt:
                serverTimestamp(),
            }
          );
        }
      );

      // -----------------------------------------
      // SUCCESS
      // -----------------------------------------

      alert(
        `"${issue.bookTitle}" has been returned successfully.`
      );
    } catch (error) {
      console.error(
        "RETURN BOOK ERROR:",
        error
      );

      alert(
        `Failed to return book: ${
          error.message
        }`
      );
    } finally {
      setProcessing(false);
    }
  };

  // =========================================================
  // RESET FILTERS
  // =========================================================

  const clearFilters = () => {
    setSearchTerm("");

    // On Returns page, keep Returned selected.
    if (isReturnsPage) {
      setStatusFilter("Returned");
    } else {
      setStatusFilter("All");
    }
  };

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <main className="main-content">

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="topbar">

        <div>

          <div className="breadcrumb">

            Gwadar Digital Library

            <span>
              /
            </span>

            {isReturnsPage
              ? "Returns"
              : "Issue Books"}

          </div>

          <h1>

            {isReturnsPage
              ? "Returned Books"
              : "Issue & Return Books"}

          </h1>

          <p>

            {isReturnsPage
              ? "View and manage returned book transactions."
              : "Manage book issue and return transactions."}

          </p>

        </div>

      </header>


      {/* ===================================================
          CONTENT
      =================================================== */}

      <section
        style={{
          padding: "30px",
        }}
      >

        {/* =================================================
            ISSUE BOOK FORM

            Hidden when /returns is active.
        ================================================= */}

        {!isReturnsPage && (

          <div
            className="panel"
            style={{
              maxWidth: "850px",
              margin: "0 auto",
            }}
          >

            {/* HEADER */}

            <div className="panel-header">

              <div>

                <h2>
                  Issue a Book
                </h2>

                <p>
                  Select a member, book and due
                  date.
                </p>

              </div>

              <div
                style={{
                  background:
                    "var(--teal-light)",
                  color:
                    "var(--ocean)",
                  padding:
                    "7px 12px",
                  borderRadius:
                    "20px",
                  fontSize:
                    "11px",
                  fontWeight:
                    "700",
                }}
              >
                {transactionStats.issued} Active
              </div>

            </div>


            {/* FORM */}

            <div
              style={{
                padding: "25px",
              }}
            >

              <form
                onSubmit={handleSubmit}
              >

                {/* =================================
                    MEMBER
                ================================= */}

                <div
                  style={{
                    marginBottom:
                      "20px",
                  }}
                >

                  <label
                    style={labelStyle}
                  >
                    Select Member
                  </label>

                  <select
                    value={selectedMember}
                    onChange={(e) =>
                      setSelectedMember(
                        e.target.value
                      )
                    }
                    style={inputStyle}
                    required
                    disabled={
                      loadingMembers ||
                      processing
                    }
                  >

                    <option value="">

                      {loadingMembers
                        ? "Loading members..."
                        : "Select a member"}

                    </option>

                    {members.map(
                      (member) => (

                        <option
                          key={member.id}
                          value={member.id}
                        >

                          {member.memberId
                            ? `${member.memberId} - `
                            : ""}

                          {member.name ||
                            "Unnamed Member"}

                        </option>

                      )
                    )}

                  </select>

                </div>


                {/* =================================
                    BOOK
                ================================= */}

                <div
                  style={{
                    marginBottom:
                      "20px",
                  }}
                >

                  <label
                    style={labelStyle}
                  >
                    Select Book
                  </label>

                  <select
                    value={selectedBook}
                    onChange={(e) =>
                      setSelectedBook(
                        e.target.value
                      )
                    }
                    style={inputStyle}
                    required
                    disabled={
                      loadingBooks ||
                      processing
                    }
                  >

                    <option value="">

                      {loadingBooks
                        ? "Loading books..."
                        : "Select a book"}

                    </option>

                    {books.map((book) => {

                      const available =
                        Number(
                          book.availableQuantity ??
                            book.quantity ??
                            0
                        );

                      return (

                        <option
                          key={book.id}
                          value={book.id}
                          disabled={
                            available <= 0
                          }
                        >

                          {book.title ||
                            "Untitled Book"}

                          {available <= 0
                            ? " - Unavailable"
                            : ` - ${available} available`}

                        </option>

                      );
                    })}

                  </select>

                </div>


                {/* =================================
                    SELECTED BOOK INFORMATION
                ================================= */}

                {selectedBookData && (

                  <div
                    className="info-box"
                    style={{
                      marginBottom:
                        "20px",
                    }}
                  >

                    <strong>
                      Selected Book
                    </strong>

                    <p
                      style={{
                        margin:
                          "8px 0 4px",
                      }}
                    >

                      <strong>
                        Title:
                      </strong>{" "}

                      {selectedBookData.title ||
                        "Untitled"}

                    </p>

                    <p
                      style={{
                        margin:
                          "0 0 4px",
                      }}
                    >

                      <strong>
                        Author:
                      </strong>{" "}

                      {selectedBookData.author ||
                        "Not specified"}

                    </p>

                    <p
                      style={{
                        margin: 0,
                      }}
                    >

                      <strong>
                        Available:
                      </strong>{" "}

                      {Number(
                        selectedBookData.availableQuantity ??
                          selectedBookData.quantity ??
                          0
                      )}

                    </p>

                  </div>

                )}


                {/* =================================
                    DATE ROW
                ================================= */}

                <div
                  style={{
                    display:
                      "grid",
                    gridTemplateColumns:
                      "1fr 1fr",
                    gap: "18px",
                    marginBottom:
                      "25px",
                  }}
                >

                  {/* ISSUE DATE */}

                  <div>

                    <label
                      style={labelStyle}
                    >
                      Issue Date
                    </label>

                    <input
                      type="date"
                      value={issueDate}
                      onChange={(e) =>
                        setIssueDate(
                          e.target.value
                        )
                      }
                      style={inputStyle}
                      required
                      disabled={
                        processing
                      }
                    />

                  </div>


                  {/* DUE DATE */}

                  <div>

                    <label
                      style={labelStyle}
                    >
                      Due Date
                    </label>

                    <input
                      type="date"
                      value={dueDate}
                      min={issueDate}
                      onChange={(e) =>
                        setDueDate(
                          e.target.value
                        )
                      }
                      style={inputStyle}
                      required
                      disabled={
                        processing
                      }
                    />

                  </div>

                </div>


                {/* =================================
                    SUBMIT
                ================================= */}

                <button
                  type="submit"
                  disabled={
                    processing ||
                    loadingBooks ||
                    loadingMembers
                  }
                  style={{
                    width: "100%",
                    padding:
                      "13px",
                    color:
                      "white",
                    border:
                      "none",
                    borderRadius:
                      "8px",
                    fontSize:
                      "14px",
                    fontWeight:
                      "600",
                    cursor:
                      processing
                        ? "not-allowed"
                        : "pointer",
                    opacity:
                      processing
                        ? 0.7
                        : 1,
                  }}
                >

                  {processing
                    ? "Processing..."
                    : "Issue Book"}

                </button>

              </form>

            </div>

          </div>

        )}


        {/* =================================================
            TRANSACTION SECTION
        ================================================= */}

        <div
          className="panel"
          style={{
            marginTop:
              isReturnsPage
                ? "0"
                : "30px",
          }}
        >

          {/* ===============================================
              TRANSACTION HEADER
          =============================================== */}

          <div
            className="panel-header"
            style={{
              flexWrap:
                "wrap",
              gap: "15px",
            }}
          >

            <div>

              <h2>

                {isReturnsPage
                  ? "Returned Transactions"
                  : "Book Transactions"}

              </h2>

              <p>

                {isReturnsPage
                  ? "View all books that have been returned."
                  : "Manage issued, overdue and returned books."}

              </p>

            </div>

            <div
              style={{
                display:
                  "flex",
                gap:
                  "8px",
                flexWrap:
                  "wrap",
              }}
            >

              <StatBadge
                label="All"
                value={
                  transactionStats.all
                }
                active={
                  statusFilter ===
                  "All"
                }
                onClick={() =>
                  setStatusFilter(
                    "All"
                  )
                }
              />

              <StatBadge
                label="Issued"
                value={
                  transactionStats.issued
                }
                active={
                  statusFilter ===
                  "Issued"
                }
                onClick={() =>
                  setStatusFilter(
                    "Issued"
                  )
                }
              />

              <StatBadge
                label="Overdue"
                value={
                  transactionStats.overdue
                }
                active={
                  statusFilter ===
                  "Overdue"
                }
                onClick={() =>
                  setStatusFilter(
                    "Overdue"
                  )
                }
              />

              <StatBadge
                label="Returned"
                value={
                  transactionStats.returned
                }
                active={
                  statusFilter ===
                  "Returned"
                }
                onClick={() =>
                  setStatusFilter(
                    "Returned"
                  )
                }
              />

            </div>

          </div>


          {/* ===============================================
              SEARCH / FILTER BAR
          =============================================== */}

          <div
            style={{
              padding:
                "18px 22px",
              borderBottom:
                "1px solid var(--border)",
              background:
                "var(--surface-soft)",
            }}
          >

            <div
              style={{
                display:
                  "flex",
                gap:
                  "12px",
                alignItems:
                  "center",
                flexWrap:
                  "wrap",
              }}
            >

              {/* SEARCH */}

              <div
                style={{
                  flex:
                    "1 1 300px",
                }}
              >

                <input
                  type="search"
                  value={
                    searchTerm
                  }
                  onChange={(e) =>
                    setSearchTerm(
                      e.target.value
                    )
                  }
                  placeholder="Search by member, member ID or book title..."
                  style={{
                    ...inputStyle,
                    margin: 0,
                  }}
                />

              </div>


              {/* STATUS */}

              <select
                value={
                  statusFilter
                }
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                style={{
                  ...inputStyle,
                  width:
                    "180px",
                  margin: 0,
                }}
              >

                <option value="All">
                  All Transactions
                </option>

                <option value="Issued">
                  Currently Issued
                </option>

                <option value="Overdue">
                  Overdue
                </option>

                <option value="Returned">
                  Returned
                </option>

              </select>


              {/* CLEAR */}

              {(searchTerm ||
                statusFilter !==
                  (isReturnsPage
                    ? "Returned"
                    : "All")) && (

                <button
                  type="button"
                  onClick={
                    clearFilters
                  }
                  style={{
                    padding:
                      "11px 15px",
                    border:
                      "1px solid var(--border)",
                    borderRadius:
                      "8px",
                    background:
                      "white",
                    color:
                      "var(--text-muted)",
                    fontSize:
                      "12px",
                    fontWeight:
                      "600",
                    cursor:
                      "pointer",
                  }}
                >

                  Clear Filters

                </button>

              )}

            </div>

          </div>


          {/* ===============================================
              RESULTS COUNT
          =============================================== */}

          <div
            style={{
              padding:
                "15px 22px",
              borderBottom:
                "1px solid var(--border)",
              color:
                "var(--text-muted)",
              fontSize:
                "12px",
            }}
          >

            Showing{" "}

            <strong
              style={{
                color:
                  "var(--navy)",
              }}
            >
              {
                filteredTransactions.length
              }
            </strong>{" "}

            of{" "}

            <strong
              style={{
                color:
                  "var(--navy)",
              }}
            >
              {issuedBooks.length}
            </strong>{" "}

            transactions

          </div>


          {/* ===============================================
              LOADING
          =============================================== */}

          {loadingIssuedBooks ? (

            <div
              style={{
                padding:
                  "55px",
                textAlign:
                  "center",
                color:
                  "var(--text-muted)",
              }}
            >

              <div
                style={{
                  fontSize:
                    "28px",
                  marginBottom:
                    "10px",
                }}
              >
                Loading...
              </div>

              Loading transactions...

            </div>

          ) : filteredTransactions.length ===
            0 ? (

            /* =============================================
                EMPTY
            ============================================= */

            <div
              style={{
                padding:
                  "55px",
                textAlign:
                  "center",
                color:
                  "var(--text-muted)",
              }}
            >

              <div
                style={{
                  fontSize:
                    "40px",
                  marginBottom:
                    "12px",
                }}
              >
                📚
              </div>

              <h3
                style={{
                  margin:
                    "0 0 7px",
                  color:
                    "var(--text-dark)",
                }}
              >

                {issuedBooks.length ===
                0
                  ? "No Transactions Yet"
                  : isReturnsPage
                  ? "No Returned Books"
                  : "No Matching Transactions"}

              </h3>

              <p
                style={{
                  margin:
                    "0",
                }}
              >

                {issuedBooks.length ===
                0
                  ? "Issued books will appear here after you issue a book."
                  : isReturnsPage
                  ? "Returned books will appear here after a book is returned."
                  : "Try changing your search or status filter."}

              </p>

              {issuedBooks.length >
                0 &&
                (searchTerm ||
                  statusFilter !==
                    (isReturnsPage
                      ? "Returned"
                      : "All")) && (

                  <button
                    type="button"
                    onClick={
                      clearFilters
                    }
                    style={{
                      marginTop:
                        "15px",
                      padding:
                        "9px 15px",
                      border:
                        "1px solid var(--border)",
                      borderRadius:
                        "7px",
                      background:
                        "white",
                      color:
                        "var(--ocean)",
                      fontWeight:
                        "600",
                      cursor:
                        "pointer",
                    }}
                  >

                    Clear Filters

                  </button>

                )}

            </div>

          ) : (

            /* =============================================
                TABLE
            ============================================= */

            <div
              className="table-container"
            >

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
                      Due Date
                    </th>

                    <th>
                      Return Date
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredTransactions.map(
                    (issue) => {

                      const status =
                        getTransactionStatus(
                          issue
                        );

                      return (

                        <tr
                          key={
                            issue.id
                          }
                        >

                          {/* MEMBER */}

                          <td>

                            <strong>
                              {issue.memberName ||
                                "Unknown Member"}
                            </strong>

                            {issue.memberId && (

                              <small
                                style={{
                                  display:
                                    "block",
                                  color:
                                    "var(--text-muted)",
                                  marginTop:
                                    "3px",
                                }}
                              >

                                ID:{" "}

                                {
                                  issue.memberId
                                }

                              </small>

                            )}

                          </td>


                          {/* BOOK */}

                          <td>

                            <strong>
                              {issue.bookTitle ||
                                "Unknown Book"}
                            </strong>

                          </td>


                          {/* ISSUE DATE */}

                          <td>
                            {issue.issueDate ||
                              "-"}
                          </td>


                          {/* DUE DATE */}

                          <td>
                            {issue.dueDate ||
                              "-"}
                          </td>


                          {/* RETURN DATE */}

                          <td>
                            {issue.returnDate ||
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


                          {/* ACTION */}

                          <td>

                            {status ===
                              "Issued" ||
                            status ===
                              "Overdue" ? (

                              <button
                                type="button"
                                onClick={() =>
                                  handleReturnBook(
                                    issue
                                  )
                                }
                                disabled={
                                  processing
                                }
                                style={{
                                  padding:
                                    "7px 13px",
                                  background:
                                    "var(--success)",
                                  color:
                                    "white",
                                  border:
                                    "none",
                                  borderRadius:
                                    "6px",
                                  fontSize:
                                    "12px",
                                  fontWeight:
                                    "600",
                                  cursor:
                                    processing
                                      ? "not-allowed"
                                      : "pointer",
                                  opacity:
                                    processing
                                      ? 0.6
                                      : 1,
                                }}
                              >

                                Return

                              </button>

                            ) : (

                              <span
                                style={{
                                  color:
                                    "var(--text-muted)",
                                  fontSize:
                                    "12px",
                                }}
                              >

                                Returned

                              </span>

                            )}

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

    </main>
  );
}


// =========================================================
// STAT BADGE
// =========================================================

function StatBadge({
  label,
  value,
  active,
  onClick,
}) {
  return (

    <button
      type="button"
      onClick={onClick}
      style={{
        border:
          active
            ? "1px solid var(--ocean)"
            : "1px solid var(--border)",

        background:
          active
            ? "var(--ocean)"
            : "white",

        color:
          active
            ? "white"
            : "var(--text)",

        padding:
          "7px 11px",

        borderRadius:
          "20px",

        fontSize:
          "11px",

        fontWeight:
          "600",

        cursor:
          "pointer",
      }}
    >

      {label} {value}

    </button>

  );
}


// =========================================================
// STATUS CLASS
// =========================================================

const getStatusClass = (status) => {
  if (status === "Returned") {
    return "returned";
  }

  if (status === "Overdue") {
    return "overdue";
  }

  return "issued";
};


// =========================================================
// FORM STYLES
// =========================================================

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  color: "var(--text-dark)",
  fontWeight: "600",
  fontSize: "13px",
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "13px",
  color: "var(--text)",
  background: "white",
  outline: "none",
};


// =========================================================
// EXPORT
// =========================================================

export default IssueBooks;
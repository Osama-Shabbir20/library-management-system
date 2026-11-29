import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "../services/firebase";

function Books() {
  // =====================================================
  // STATE
  // =====================================================

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] =
    useState(true);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);

  const [search, setSearch] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    quantity: "",
  });

  // =====================================================
  // LOAD BOOKS
  // =====================================================

  useEffect(() => {
    const booksRef = collection(db, "books");

    const unsubscribe = onSnapshot(
      booksRef,
      (snapshot) => {
        const booksData = snapshot.docs.map((book) => ({
          id: book.id,
          ...book.data(),
        }));

        console.log("Books loaded:", booksData);

        setBooks(booksData);
        setLoading(false);
      },
      (firebaseError) => {
        console.error(
          "Error loading books:",
          firebaseError
        );

        setError(
          "Unable to load books. Please check your Firebase connection."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================================
  // LOAD CATEGORIES
  // =====================================================

  useEffect(() => {
    const categoriesRef = collection(
      db,
      "categories"
    );

    const unsubscribe = onSnapshot(
      categoriesRef,
      (snapshot) => {
        const categoriesData =
          snapshot.docs.map((category) => ({
            id: category.id,
            ...category.data(),
          }));

        console.log(
          "Books page - categories:",
          categoriesData
        );

        setCategories(categoriesData);
        setLoadingCategories(false);
      },
      (firebaseError) => {
        console.error(
          "Error loading categories:",
          firebaseError
        );

        setLoadingCategories(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================================
  // FORM INPUT
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Clear previous messages while editing
    setMessage("");
    setError("");
  };

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setFormData({
      title: "",
      author: "",
      isbn: "",
      category: "",
      quantity: "",
    });

    setEditingBookId(null);
    setShowForm(false);

    setMessage("");
    setError("");
  };

  // =====================================================
  // OPEN ADD FORM
  // =====================================================

  const openAddForm = () => {
    setFormData({
      title: "",
      author: "",
      isbn: "",
      category: "",
      quantity: "",
    });

    setEditingBookId(null);
    setShowForm(true);

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // SUBMIT BOOK
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      // -------------------------------------------------
      // VALIDATE TITLE
      // -------------------------------------------------

      const title = formData.title.trim();

      if (!title) {
        throw new Error(
          "Please enter the book title."
        );
      }

      // -------------------------------------------------
      // VALIDATE AUTHOR
      // -------------------------------------------------

      const author = formData.author.trim();

      if (!author) {
        throw new Error(
          "Please enter the author name."
        );
      }

      // -------------------------------------------------
      // VALIDATE CATEGORY
      // -------------------------------------------------

      const category =
        formData.category.trim();

      if (!category) {
        throw new Error(
          "Please select a category."
        );
      }

      // -------------------------------------------------
      // VALIDATE QUANTITY
      // -------------------------------------------------

      const quantity = Number(
        formData.quantity
      );

      if (
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        throw new Error(
          "Quantity must be greater than 0."
        );
      }

      if (!Number.isInteger(quantity)) {
        throw new Error(
          "Quantity must be a whole number."
        );
      }

      // =================================================
      // UPDATE EXISTING BOOK
      // =================================================

      if (editingBookId) {
        const oldBook = books.find(
          (book) =>
            book.id === editingBookId
        );

        if (!oldBook) {
          throw new Error(
            "The book you are trying to edit no longer exists."
          );
        }

        const oldQuantity = Number(
          oldBook.quantity || 0
        );

        const oldAvailable = Number(
          oldBook.availableQuantity ??
            oldQuantity
        );

        // -----------------------------------------------
        // CALCULATE ISSUED COPIES
        // -----------------------------------------------

        const issuedCopies =
          Math.max(
            0,
            oldQuantity - oldAvailable
          );

        // -----------------------------------------------
        // PROTECT ISSUED COPIES
        // -----------------------------------------------

        if (
          quantity < issuedCopies
        ) {
          throw new Error(
            `Quantity cannot be less than ${issuedCopies}. ${issuedCopies} copy/copies are currently issued.`
          );
        }

        // -----------------------------------------------
        // CALCULATE NEW AVAILABLE
        // -----------------------------------------------

        const newAvailableQuantity =
          quantity - issuedCopies;

        const bookRef = doc(
          db,
          "books",
          editingBookId
        );

        await updateDoc(bookRef, {
          title,
          author,
          isbn: formData.isbn.trim(),
          category,
          quantity,
          availableQuantity:
            newAvailableQuantity,
          updatedAt:
            serverTimestamp(),
        });

        console.log(
          "BOOK UPDATED:",
          editingBookId
        );

        setMessage(
          `"${title}" was updated successfully.`
        );
      }

      // =================================================
      // ADD NEW BOOK
      // =================================================

      else {
        const bookData = {
          title,
          author,
          isbn: formData.isbn.trim(),
          category,
          quantity,
          availableQuantity: quantity,
          createdAt:
            serverTimestamp(),
          updatedAt:
            serverTimestamp(),
        };

        const document = await addDoc(
          collection(db, "books"),
          bookData
        );

        console.log(
          "BOOK ADDED:",
          document.id
        );

        setMessage(
          `"${title}" was added successfully.`
        );
      }

      // -------------------------------------------------
      // RESET
      // -------------------------------------------------

      setFormData({
        title: "",
        author: "",
        isbn: "",
        category: "",
        quantity: "",
      });

      setEditingBookId(null);
      setShowForm(false);
    } catch (err) {
      console.error(
        "Error saving book:",
        err
      );

      setError(
        err?.message ||
          "Something went wrong while saving the book."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // EDIT BOOK
  // =====================================================

  const handleEdit = (book) => {
    setFormData({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      category: book.category || "",
      quantity:
        book.quantity ??
        "",
    });

    setEditingBookId(book.id);
    setShowForm(true);

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // DELETE BOOK
  // =====================================================

  const handleDelete = async (book) => {
    if (!book?.id) {
      return;
    }

    // ---------------------------------------------------
    // CHECK CURRENT ISSUED COPIES
    // ---------------------------------------------------

    const quantity = Number(
      book.quantity || 0
    );

    const availableQuantity =
      Number(
        book.availableQuantity ??
          quantity
      );

    const issuedCopies =
      Math.max(
        0,
        quantity - availableQuantity
      );

    // ---------------------------------------------------
    // DON'T DELETE BOOK WITH ACTIVE ISSUES
    // ---------------------------------------------------

    if (issuedCopies > 0) {
      setError(
        `Cannot delete "${book.title}". ${issuedCopies} copy/copies are currently issued.`
      );

      setMessage("");

      return;
    }

    // ---------------------------------------------------
    // CONFIRM
    // ---------------------------------------------------

    const confirmDelete =
      window.confirm(
        `Are you sure you want to delete "${book.title}"?\n\nThis action cannot be undone.`
      );

    if (!confirmDelete) {
      return;
    }

    setDeletingId(book.id);
    setMessage("");
    setError("");

    try {
      await deleteDoc(
        doc(
          db,
          "books",
          book.id
        )
      );

      setMessage(
        `"${book.title}" was deleted successfully.`
      );

      console.log(
        "BOOK DELETED:",
        book.id
      );
    } catch (err) {
      console.error(
        "Error deleting book:",
        err
      );

      setError(
        err?.message ||
          "Unable to delete the book."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // FILTER BOOKS
  // =====================================================

  const filteredBooks = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    if (!searchText) {
      return books;
    }

    return books.filter((book) => {
      const title =
        String(
          book.title || ""
        ).toLowerCase();

      const author =
        String(
          book.author || ""
        ).toLowerCase();

      const isbn =
        String(
          book.isbn || ""
        ).toLowerCase();

      const category =
        String(
          book.category || ""
        ).toLowerCase();

      return (
        title.includes(searchText) ||
        author.includes(searchText) ||
        isbn.includes(searchText) ||
        category.includes(searchText)
      );
    });
  }, [books, search]);

  // =====================================================
  // BOOK COUNTS
  // =====================================================

  const totalCopies = useMemo(() => {
    return books.reduce(
      (total, book) =>
        total +
        Number(
          book.quantity || 0
        ),
      0
    );
  }, [books]);

  const availableCopies = useMemo(() => {
    return books.reduce(
      (total, book) =>
        total +
        Number(
          book.availableQuantity ??
            book.quantity ??
            0
        ),
      0
    );
  }, [books]);

  const issuedCopies =
    Math.max(
      0,
      totalCopies -
        availableCopies
    );

  // =====================================================
  // CATEGORY NAME
  // =====================================================

  const getCategoryName = (
    category
  ) => {
    if (!category) {
      return "-";
    }

    return category;
  };

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="main-content">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="topbar">

        <div>
          <div
            className="breadcrumb"
            style={{
              marginBottom: "6px",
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
            Books
          </div>

          <h1>
            Books
          </h1>

          <p>
            Manage your library book collection
          </p>
        </div>

      </header>

      <section
        style={{
          padding: "30px",
        }}
      >

        {/* =================================================
            SUMMARY CARDS
        ================================================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, 1fr)",
            gap: "16px",
            marginBottom: "24px",
          }}
        >

          <SummaryCard
            title="Book Titles"
            value={books.length}
            color="#246fa8"
            background="#e6f2fb"
          />

          <SummaryCard
            title="Total Copies"
            value={totalCopies}
            color="#16865a"
            background="#e3f7ee"
          />

          <SummaryCard
            title="Issued Copies"
            value={issuedCopies}
            color="#c88919"
            background="#fff4d6"
          />

        </div>

        {/* =================================================
            CONTROLS
        ================================================= */}

        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            marginBottom: "20px",
            gap: "15px",
            flexWrap: "wrap",
          }}
        >

          {/* SEARCH */}

          <div
            style={{
              flex: "1 1 300px",
              maxWidth: "500px",
              position: "relative",
            }}
          >

            <input
              type="search"
              placeholder="Search by title, author, ISBN or category..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              style={{
                width: "100%",
                padding:
                  "12px 15px",
                border:
                  "1px solid #d1d5db",
                borderRadius:
                  "8px",
                fontSize:
                  "14px",
                background:
                  "white",
                boxSizing:
                  "border-box",
              }}
            />

          </div>

          {/* ADD BUTTON */}

          <button
            type="button"
            onClick={
              showForm
                ? resetForm
                : openAddForm
            }
            style={{
              padding:
                "12px 20px",
              background:
                showForm
                  ? "#6b7280"
                  : "#176b87",
              color:
                "white",
              border:
                "none",
              borderRadius:
                "8px",
              cursor:
                "pointer",
              fontWeight:
                "600",
              whiteSpace:
                "nowrap",
            }}
          >
            {showForm
              ? "Close Form"
              : "+ Add New Book"}
          </button>

        </div>

        {/* =================================================
            MESSAGES
        ================================================= */}

        {message && (
          <div
            className="success-box"
            style={{
              marginBottom:
                "20px",
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            className="danger-box"
            style={{
              marginBottom:
                "20px",
            }}
          >
            {error}
          </div>
        )}

        {/* =================================================
            ADD / EDIT FORM
        ================================================= */}

        {showForm && (

          <div
            className="panel"
            style={{
              marginBottom:
                "25px",
              overflow:
                "visible",
            }}
          >

            <div
              className="panel-header"
            >

              <div>
                <h2>
                  {editingBookId
                    ? "Edit Book"
                    : "Add New Book"}
                </h2>

                <p>
                  {editingBookId
                    ? "Update the book information below."
                    : "Enter the details of the new book."}
                </p>
              </div>

            </div>

            <div
              style={{
                padding:
                  "24px",
              }}
            >

              <form
                onSubmit={
                  handleSubmit
                }
              >

                <div
                  style={{
                    display:
                      "grid",
                    gridTemplateColumns:
                      "repeat(2, minmax(0, 1fr))",
                    gap:
                      "20px",
                  }}
                >

                  {/* TITLE */}

                  <div>
                    <label
                      style={
                        labelStyle
                      }
                    >
                      Book Title
                      <span
                        style={{
                          color:
                            "#c94b4b",
                        }}
                      >
                        {" "}
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="title"
                      value={
                        formData.title
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter book title"
                      required
                      style={
                        inputStyle
                      }
                    />
                  </div>

                  {/* AUTHOR */}

                  <div>
                    <label
                      style={
                        labelStyle
                      }
                    >
                      Author
                      <span
                        style={{
                          color:
                            "#c94b4b",
                        }}
                      >
                        {" "}
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="author"
                      value={
                        formData.author
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter author name"
                      required
                      style={
                        inputStyle
                      }
                    />
                  </div>

                  {/* ISBN */}

                  <div>
                    <label
                      style={
                        labelStyle
                      }
                    >
                      ISBN
                    </label>

                    <input
                      type="text"
                      name="isbn"
                      value={
                        formData.isbn
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter ISBN (optional)"
                      style={
                        inputStyle
                      }
                    />
                  </div>

                  {/* CATEGORY */}

                  <div>
                    <label
                      style={
                        labelStyle
                      }
                    >
                      Category
                      <span
                        style={{
                          color:
                            "#c94b4b",
                        }}
                      >
                        {" "}
                        *
                      </span>
                    </label>

                    <select
                      name="category"
                      value={
                        formData.category
                      }
                      onChange={
                        handleChange
                      }
                      required
                      style={
                        inputStyle
                      }
                    >

                      <option value="">
                        {loadingCategories
                          ? "Loading categories..."
                          : "Select category"}
                      </option>

                      {categories.map(
                        (
                          category
                        ) => {

                          const categoryName =
                            category.name ||
                            category.title ||
                            category.category ||
                            "";

                          if (
                            !categoryName
                          ) {
                            return null;
                          }

                          return (
                            <option
                              key={
                                category.id
                              }
                              value={
                                categoryName
                              }
                            >
                              {
                                categoryName
                              }
                            </option>
                          );
                        }
                      )}

                    </select>

                    {!loadingCategories &&
                      categories.length ===
                        0 && (
                        <small
                          style={{
                            display:
                              "block",
                            marginTop:
                              "7px",
                            color:
                              "#c88919",
                          }}
                        >
                          No categories found.
                          Add categories first.
                        </small>
                      )}

                  </div>

                  {/* QUANTITY */}

                  <div>
                    <label
                      style={
                        labelStyle
                      }
                    >
                      Quantity
                      <span
                        style={{
                          color:
                            "#c94b4b",
                        }}
                      >
                        {" "}
                        *
                      </span>
                    </label>

                    <input
                      type="number"
                      name="quantity"
                      value={
                        formData.quantity
                      }
                      onChange={
                        handleChange
                      }
                      min="1"
                      step="1"
                      placeholder="Enter number of copies"
                      required
                      style={
                        inputStyle
                      }
                    />

                    {editingBookId && (
                      <small
                        style={{
                          display:
                            "block",
                          marginTop:
                            "7px",
                          color:
                            "#6b7d8b",
                        }}
                      >
                        When editing, currently
                        issued copies cannot be
                        removed from the total.
                      </small>
                    )}

                  </div>

                </div>

                {/* BUTTONS */}

                <div
                  style={{
                    marginTop:
                      "25px",
                    display:
                      "flex",
                    gap:
                      "10px",
                    flexWrap:
                      "wrap",
                  }}
                >

                  <button
                    type="submit"
                    disabled={
                      saving
                    }
                    style={{
                      padding:
                        "12px 25px",
                      background:
                        saving
                          ? "#94a3af"
                          : "#16865a",
                      color:
                        "white",
                      border:
                        "none",
                      borderRadius:
                        "8px",
                      cursor:
                        saving
                          ? "not-allowed"
                          : "pointer",
                      fontWeight:
                        "600",
                    }}
                  >
                    {saving
                      ? "Saving..."
                      : editingBookId
                      ? "Update Book"
                      : "Save Book"}
                  </button>

                  <button
                    type="button"
                    onClick={
                      resetForm
                    }
                    disabled={
                      saving
                    }
                    style={{
                      padding:
                        "12px 25px",
                      background:
                        "#6b7280",
                      color:
                        "white",
                      border:
                        "none",
                      borderRadius:
                        "8px",
                      cursor:
                        saving
                          ? "not-allowed"
                          : "pointer",
                      fontWeight:
                        "600",
                    }}
                  >
                    Cancel
                  </button>

                </div>

              </form>

            </div>

          </div>
        )}

        {/* =================================================
            BOOK COLLECTION
        ================================================= */}

        <div
          className="panel"
        >

          {/* HEADER */}

          <div
            className="panel-header"
          >

            <div>
              <h2>
                Book Collection
              </h2>

              <p>
                {search
                  ? `${filteredBooks.length} matching result${
                      filteredBooks.length !==
                      1
                        ? "s"
                        : ""
                    }`
                  : `${books.length} book${
                      books.length !==
                      1
                        ? "s"
                        : ""
                    } in the library`}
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

              <span
                className="status issued"
              >
                {availableCopies}{" "}
                Available
              </span>

              {issuedCopies >
                0 && (
                <span
                  className="status overdue"
                  style={{
                    background:
                      "#fff4d6",
                    color:
                      "#8a620f",
                  }}
                >
                  {issuedCopies}{" "}
                  Issued
                </span>
              )}

            </div>

          </div>

          {/* LOADING */}

          {loading ? (

            <div
              style={{
                padding:
                  "55px",
                textAlign:
                  "center",
                color:
                  "#6b7d8b",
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
                ⟳
              </div>

              Loading books...

            </div>

          ) : filteredBooks.length ===
            0 ? (

            /* EMPTY */

            <div
              style={{
                padding:
                  "60px 30px",
                textAlign:
                  "center",
                color:
                  "#6b7d8b",
              }}
            >

              <div
                style={{
                  fontSize:
                    "42px",
                  marginBottom:
                    "12px",
                }}
              >
                📚
              </div>

              <h3
                style={{
                  margin:
                    "0 0 8px",
                  color:
                    "#243746",
                }}
              >
                {search
                  ? "No Books Found"
                  : "No Books Added Yet"}
              </h3>

              <p
                style={{
                  margin:
                    "0 0 20px",
                }}
              >
                {search
                  ? "Try a different search term."
                  : "Start building your library collection by adding a book."}
              </p>

              {!search && (
                <button
                  type="button"
                  onClick={
                    openAddForm
                  }
                  style={{
                    padding:
                      "10px 18px",
                    background:
                      "#176b87",
                    color:
                      "white",
                    border:
                      "none",
                    borderRadius:
                      "8px",
                    cursor:
                      "pointer",
                    fontWeight:
                      "600",
                  }}
                >
                  + Add First Book
                </button>
              )}

            </div>

          ) : (

            /* TABLE */

            <div
              className="table-container"
            >

              <table>

                <thead>

                  <tr>

                    <th>
                      Title
                    </th>

                    <th>
                      Author
                    </th>

                    <th>
                      ISBN
                    </th>

                    <th>
                      Category
                    </th>

                    <th>
                      Quantity
                    </th>

                    <th>
                      Available
                    </th>

                    <th>
                      Issued
                    </th>

                    <th>
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredBooks.map(
                    (book) => {

                      const quantity =
                        Number(
                          book.quantity ||
                            0
                        );

                      const available =
                        Number(
                          book.availableQuantity ??
                            quantity
                        );

                      const issued =
                        Math.max(
                          0,
                          quantity -
                            available
                        );

                      return (
                        <tr
                          key={
                            book.id
                          }
                        >

                          {/* TITLE */}

                          <td>

                            <strong>
                              {
                                book.title ||
                                "Untitled Book"
                              }
                            </strong>

                          </td>

                          {/* AUTHOR */}

                          <td>
                            {
                              book.author ||
                              "-"
                            }
                          </td>

                          {/* ISBN */}

                          <td>
                            {
                              book.isbn ||
                              "-"
                            }
                          </td>

                          {/* CATEGORY */}

                          <td>
                            {getCategoryName(
                              book.category
                            )}
                          </td>

                          {/* TOTAL */}

                          <td>
                            <strong>
                              {
                                quantity
                              }
                            </strong>
                          </td>

                          {/* AVAILABLE */}

                          <td>

                            <span
                              className="status"
                              style={{
                                background:
                                  available >
                                  0
                                    ? "#e3f7ee"
                                    : "#fde8e8",
                                color:
                                  available >
                                  0
                                    ? "#16865a"
                                    : "#c94b4b",
                              }}
                            >
                              {
                                available
                              }
                            </span>

                          </td>

                          {/* ISSUED */}

                          <td>

                            <span
                              className="status"
                              style={{
                                background:
                                  issued >
                                  0
                                    ? "#fff4d6"
                                    : "#f1f5f9",
                                color:
                                  issued >
                                  0
                                    ? "#8a620f"
                                    : "#64748b",
                              }}
                            >
                              {
                                issued
                              }
                            </span>

                          </td>

                          {/* ACTIONS */}

                          <td>

                            <div
                              style={{
                                display:
                                  "flex",
                                gap:
                                  "7px",
                                flexWrap:
                                  "wrap",
                              }}
                            >

                              <button
                                type="button"
                                onClick={() =>
                                  handleEdit(
                                    book
                                  )
                                }
                                style={{
                                  padding:
                                    "7px 12px",
                                  background:
                                    "#e6f2fb",
                                  color:
                                    "#246fa8",
                                  border:
                                    "none",
                                  borderRadius:
                                    "6px",
                                  cursor:
                                    "pointer",
                                  fontSize:
                                    "12px",
                                  fontWeight:
                                    "600",
                                }}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(
                                    book
                                  )
                                }
                                disabled={
                                  deletingId ===
                                  book.id
                                }
                                style={{
                                  padding:
                                    "7px 12px",
                                  background:
                                    issued >
                                    0
                                      ? "#f3f4f6"
                                      : "#fde8e8",
                                  color:
                                    issued >
                                    0
                                      ? "#9ca3af"
                                      : "#c94b4b",
                                  border:
                                    "none",
                                  borderRadius:
                                    "6px",
                                  cursor:
                                    issued >
                                      0 ||
                                    deletingId ===
                                      book.id
                                      ? "not-allowed"
                                      : "pointer",
                                  fontSize:
                                    "12px",
                                  fontWeight:
                                    "600",
                                }}
                                title={
                                  issued >
                                  0
                                    ? "Cannot delete a book with issued copies"
                                    : "Delete book"
                                }
                              >
                                {deletingId ===
                                book.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>

                            </div>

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

// =====================================================
// SUMMARY CARD
// =====================================================

function SummaryCard({
  title,
  value,
  color,
  background,
}) {
  return (
    <div
      className="stat-card"
      style={{
        minHeight: "95px",
      }}
    >

      <div
        className="stat-icon"
        style={{
          background,
          color,
        }}
      >
        ▣
      </div>

      <div>
        <p>
          {title}
        </p>

        <h2>
          {value}
        </h2>
      </div>

    </div>
  );
}

// =====================================================
// FORM STYLES
// =====================================================

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  color: "#243746",
  fontWeight: "600",
  fontSize: "13px",
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  border:
    "1px solid #d1d5db",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "14px",
  background: "white",
  color: "#243746",
  outline: "none",
};

export default Books;
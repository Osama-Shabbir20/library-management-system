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

function Categories() {
  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");

  const [loadingCategories, setLoadingCategories] =
    useState(true);

  const [loadingBooks, setLoadingBooks] =
    useState(true);

  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // LOAD CATEGORIES
  // ==========================================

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

        setCategories(categoriesData);
        setLoadingCategories(false);
      },
      (error) => {
        console.error(
          "Error loading categories:",
          error
        );

        setError(
          "Unable to load categories. Please check your Firebase connection."
        );

        setLoadingCategories(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // LOAD BOOKS
  // Used to count books in each category
  // ==========================================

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
          "Error loading books:",
          error
        );

        setLoadingBooks(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // CLEAR MESSAGES
  // ==========================================

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
    clearMessages();
  };

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleNameChange = (e) => {
    setName(e.target.value);

    if (error) {
      setError("");
    }
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value);
  };

  // ==========================================
  // CHECK DUPLICATE CATEGORY
  // ==========================================

  const categoryExists = (categoryName) => {
    const normalizedName =
      categoryName.trim().toLowerCase();

    return categories.some((category) => {
      if (editingId && category.id === editingId) {
        return false;
      }

      return (
        String(category.name || "")
          .trim()
          .toLowerCase() === normalizedName
      );
    });
  };

  // ==========================================
  // ADD / UPDATE CATEGORY
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    clearMessages();

    const categoryName = name.trim();
    const categoryDescription =
      description.trim();

    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

    if (!categoryName) {
      setError(
        "Please enter a category name."
      );
      return;
    }

    if (categoryName.length < 2) {
      setError(
        "Category name must contain at least 2 characters."
      );
      return;
    }

    if (categoryName.length > 80) {
      setError(
        "Category name cannot exceed 80 characters."
      );
      return;
    }

    if (categoryExists(categoryName)) {
      setError(
        "A category with this name already exists."
      );
      return;
    }

    try {
      setSaving(true);

      // ========================================
      // UPDATE CATEGORY
      // ========================================

      if (editingId) {
        const categoryRef = doc(
          db,
          "categories",
          editingId
        );

        await updateDoc(categoryRef, {
          name: categoryName,
          description: categoryDescription,
          updatedAt: serverTimestamp(),
        });

        setMessage(
          "Category updated successfully."
        );
      }

      // ========================================
      // ADD CATEGORY
      // ========================================

      else {
        await addDoc(
          collection(db, "categories"),
          {
            name: categoryName,
            description: categoryDescription,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );

        setMessage(
          "Category added successfully."
        );
      }

      // Reset only form fields.
      // Keep success message visible.
      setName("");
      setDescription("");
      setEditingId(null);

    } catch (err) {
      console.error(
        "Error saving category:",
        err
      );

      setError(
        err.message ||
          "Failed to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // EDIT CATEGORY
  // ==========================================

  const handleEdit = (category) => {
    setEditingId(category.id);

    setName(category.name || "");

    setDescription(
      category.description || ""
    );

    clearMessages();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const handleCancelEdit = () => {
    resetForm();
  };

  // ==========================================
  // COUNT BOOKS IN CATEGORY
  // ==========================================

  const getBookCount = (categoryName) => {
    if (!categoryName) {
      return 0;
    }

    return books.filter((book) => {
      return (
        String(book.category || "")
          .trim()
          .toLowerCase() ===
        String(categoryName)
          .trim()
          .toLowerCase()
      );
    }).length;
  };

  // ==========================================
  // DELETE CATEGORY
  // ==========================================

  const handleDelete = async (category) => {
    clearMessages();

    const bookCount = getBookCount(
      category.name
    );

    // ------------------------------------------
    // PREVENT DELETE IF CATEGORY IS IN USE
    // ------------------------------------------

    if (bookCount > 0) {
      setError(
        `Cannot delete "${category.name}" because ${bookCount} book${
          bookCount === 1 ? "" : "s"
        } currently use this category. Change the book categor${
          bookCount === 1 ? "y" : "ies"
        } first.`
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(category.id);

      await deleteDoc(
        doc(
          db,
          "categories",
          category.id
        )
      );

      // If deleted category was being edited,
      // reset the form.
      if (editingId === category.id) {
        resetForm();
      }

      setMessage(
        "Category deleted successfully."
      );

    } catch (err) {
      console.error(
        "Error deleting category:",
        err
      );

      setError(
        err.message ||
          "Failed to delete category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // FILTER CATEGORIES
  // ==========================================

  const filteredCategories = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    if (!searchText) {
      return categories;
    }

    return categories.filter(
      (category) => {
        const categoryName =
          String(category.name || "")
            .toLowerCase();

        const categoryDescription =
          String(
            category.description || ""
          ).toLowerCase();

        return (
          categoryName.includes(
            searchText
          ) ||
          categoryDescription.includes(
            searchText
          )
        );
      }
    );
  }, [categories, search]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalCategories =
    categories.length;

  const categoriesInUse =
    categories.filter(
      (category) =>
        getBookCount(category.name) > 0
    ).length;

  const emptyCategories =
    totalCategories - categoriesInUse;

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="main-content">

      {/* ======================================
          HEADER
      ======================================= */}

      <header className="topbar">
        <div>
          <h1>Categories</h1>

          <p>
            Manage and organize your library
            book categories
          </p>
        </div>
      </header>

      <section
        style={{
          padding: "30px",
        }}
      >

        {/* ====================================
            STATISTICS
        ===================================== */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",
            gap: "18px",
            maxWidth: "1100px",
            margin: "0 auto 25px",
          }}
        >

          {/* TOTAL */}

          <div style={statCardStyle}>
            <div style={statIconStyle}>
              #
            </div>

            <div>
              <p style={statLabelStyle}>
                Total Categories
              </p>

              <h3 style={statValueStyle}>
                {totalCategories}
              </h3>
            </div>
          </div>

          {/* IN USE */}

          <div style={statCardStyle}>
            <div
              style={{
                ...statIconStyle,
                background: "#dcfce7",
                color: "#15803d",
              }}
            >
              ✓
            </div>

            <div>
              <p style={statLabelStyle}>
                Categories In Use
              </p>

              <h3 style={statValueStyle}>
                {categoriesInUse}
              </h3>
            </div>
          </div>

          {/* EMPTY */}

          <div style={statCardStyle}>
            <div
              style={{
                ...statIconStyle,
                background: "#fef3c7",
                color: "#b45309",
              }}
            >
              0
            </div>

            <div>
              <p style={statLabelStyle}>
                Empty Categories
              </p>

              <h3 style={statValueStyle}>
                {emptyCategories}
              </h3>
            </div>
          </div>

        </div>

        {/* ====================================
            MESSAGE
        ===================================== */}

        {message && (
          <div
            style={{
              maxWidth: "1100px",
              margin: "0 auto 20px",
              padding: "13px 16px",
              background: "#dcfce7",
              color: "#166534",
              border:
                "1px solid #bbf7d0",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              maxWidth: "1100px",
              margin: "0 auto 20px",
              padding: "13px 16px",
              background: "#fee2e2",
              color: "#991b1b",
              border:
                "1px solid #fecaca",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            {error}
          </div>
        )}

        {/* ====================================
            CATEGORY FORM
        ===================================== */}

        <div
          style={{
            maxWidth: "850px",
            margin: "0 auto 30px",
            background: "white",
            padding: "30px",
            borderRadius: "12px",
            boxShadow:
              "0 3px 15px rgba(0,0,0,0.06)",
          }}
        >

          <div
            style={{
              marginBottom: "25px",
            }}
          >

            <h2
              style={{
                margin: 0,
                marginBottom: "7px",
              }}
            >
              {editingId
                ? "Edit Category"
                : "Add New Category"}
            </h2>

            <p
              style={{
                color: "#6b7280",
                margin: 0,
                fontSize: "14px",
              }}
            >
              {editingId
                ? "Update the selected category information."
                : "Create a category to organize your books."}
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* NAME */}

            <div
              style={{
                marginBottom: "20px",
              }}
            >

              <label style={labelStyle}>
                Category Name
              </label>

              <input
                type="text"
                value={name}
                onChange={
                  handleNameChange
                }
                placeholder="e.g. Computer Science"
                maxLength={80}
                style={inputStyle}
                disabled={saving}
                required
              />

              <div
                style={{
                  textAlign: "right",
                  marginTop: "5px",
                  color: "#9ca3af",
                  fontSize: "12px",
                }}
              >
                {name.length}/80
              </div>

            </div>

            {/* DESCRIPTION */}

            <div
              style={{
                marginBottom: "25px",
              }}
            >

              <label style={labelStyle}>
                Description
              </label>

              <textarea
                value={description}
                onChange={
                  handleDescriptionChange
                }
                placeholder="Enter a short description for this category..."
                rows={4}
                maxLength={300}
                disabled={saving}
                style={{
                  ...inputStyle,
                  resize: "vertical",
                  minHeight: "100px",
                }}
              />

              <div
                style={{
                  textAlign: "right",
                  marginTop: "5px",
                  color: "#9ca3af",
                  fontSize: "12px",
                }}
              >
                {description.length}/300
              </div>

            </div>

            {/* BUTTONS */}

            <div
              style={{
                display: "flex",
                gap: "10px",
              }}
            >

              <button
                type="submit"
                disabled={saving}
                style={{
                  flex: 1,
                  padding: "13px",
                  background: saving
                    ? "#93c5fd"
                    : "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: saving
                    ? "not-allowed"
                    : "pointer",
                  fontSize: "15px",
                  fontWeight: "600",
                }}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Category"
                  : "Add Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={
                    handleCancelEdit
                  }
                  disabled={saving}
                  style={{
                    padding:
                      "13px 22px",
                    background:
                      "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor:
                      saving
                        ? "not-allowed"
                        : "pointer",
                    fontSize: "15px",
                    fontWeight: "600",
                  }}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </div>

        {/* ====================================
            CATEGORY TABLE
        ===================================== */}

        <div
          style={{
            maxWidth: "1100px",
            margin: "0 auto",
            background: "white",
            borderRadius: "12px",
            boxShadow:
              "0 3px 15px rgba(0,0,0,0.06)",
            overflow: "hidden",
          }}
        >

          {/* TABLE HEADER */}

          <div
            style={{
              padding: "22px 24px",
              borderBottom:
                "1px solid #e5e7eb",
            }}
          >

            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
                alignItems: "center",
                gap: "15px",
                flexWrap: "wrap",
              }}
            >

              <div>
                <h2
                  style={{
                    margin: 0,
                  }}
                >
                  All Categories
                </h2>

                <p
                  style={{
                    color: "#6b7280",
                    margin:
                      "6px 0 0",
                    fontSize: "14px",
                  }}
                >
                  {filteredCategories.length}{" "}
                  of {categories.length}{" "}
                  categories shown
                </p>
              </div>

              {/* SEARCH */}

              <div
                style={{
                  position: "relative",
                  width: "300px",
                  maxWidth: "100%",
                }}
              >

                <input
                  type="text"
                  placeholder="Search categories..."
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                  style={{
                    width: "100%",
                    padding:
                      "11px 14px",
                    border:
                      "1px solid #d1d5db",
                    borderRadius:
                      "8px",
                    boxSizing:
                      "border-box",
                    fontSize: "14px",
                    outline: "none",
                  }}
                />

              </div>

            </div>

          </div>

          {/* LOADING */}

          {loadingCategories ? (

            <div
              style={{
                padding: "60px",
                textAlign: "center",
                color: "#6b7280",
              }}
            >
              Loading categories...
            </div>

          ) : filteredCategories.length ===
            0 ? (

            /* EMPTY */

            <div
              style={{
                padding: "60px 30px",
                textAlign: "center",
                color: "#6b7280",
              }}
            >

              <div
                style={{
                  width: "60px",
                  height: "60px",
                  margin:
                    "0 auto 15px",
                  borderRadius: "50%",
                  background: "#eff6ff",
                  color: "#2563eb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "center",
                  fontSize: "25px",
                  fontWeight: "700",
                }}
              >
                #
              </div>

              <h3
                style={{
                  margin:
                    "0 0 8px",
                  color: "#374151",
                }}
              >
                {search
                  ? "No Categories Found"
                  : "No Categories Yet"}
              </h3>

              <p
                style={{
                  margin: 0,
                }}
              >
                {search
                  ? "Try a different search term."
                  : "Create your first category using the form above."}
              </p>

            </div>

          ) : (

            /* TABLE */

            <div
              style={{
                overflowX: "auto",
              }}
            >

              <table
                style={{
                  width: "100%",
                  borderCollapse:
                    "collapse",
                  minWidth: "750px",
                }}
              >

                <thead>

                  <tr
                    style={{
                      background:
                        "#f9fafb",
                    }}
                  >

                    <th style={thStyle}>
                      Category
                    </th>

                    <th style={thStyle}>
                      Description
                    </th>

                    <th style={thStyle}>
                      Books
                    </th>

                    <th style={thStyle}>
                      Status
                    </th>

                    <th style={thStyle}>
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredCategories.map(
                    (category) => {

                      const bookCount =
                        getBookCount(
                          category.name
                        );

                      const isDeleting =
                        deletingId ===
                        category.id;

                      return (
                        <tr
                          key={
                            category.id
                          }
                          style={{
                            borderBottom:
                              "1px solid #f0f0f0",
                          }}
                        >

                          {/* CATEGORY */}

                          <td
                            style={
                              tdStyle
                            }
                          >

                            <strong
                              style={{
                                color:
                                  "#111827",
                              }}
                            >
                              {category.name ||
                                "Unnamed Category"}
                            </strong>

                          </td>

                          {/* DESCRIPTION */}

                          <td
                            style={{
                              ...tdStyle,
                              maxWidth:
                                "350px",
                            }}
                          >

                            <span
                              style={{
                                color:
                                  "#6b7280",
                              }}
                            >
                              {category.description ||
                                "No description"}
                            </span>

                          </td>

                          {/* BOOK COUNT */}

                          <td
                            style={
                              tdStyle
                            }
                          >

                            <span
                              style={{
                                display:
                                  "inline-block",
                                minWidth:
                                  "32px",
                                padding:
                                  "5px 9px",
                                textAlign:
                                  "center",
                                borderRadius:
                                  "15px",
                                background:
                                  "#eff6ff",
                                color:
                                  "#1d4ed8",
                                fontWeight:
                                  "600",
                                fontSize:
                                  "12px",
                              }}
                            >
                              {loadingBooks
                                ? "..."
                                : bookCount}
                            </span>

                          </td>

                          {/* STATUS */}

                          <td
                            style={
                              tdStyle
                            }
                          >

                            <span
                              style={{
                                display:
                                  "inline-block",
                                padding:
                                  "5px 10px",
                                borderRadius:
                                  "20px",
                                background:
                                  bookCount >
                                  0
                                    ? "#dcfce7"
                                    : "#f3f4f6",
                                color:
                                  bookCount >
                                  0
                                    ? "#166534"
                                    : "#6b7280",
                                fontSize:
                                  "12px",
                                fontWeight:
                                  "600",
                              }}
                            >
                              {bookCount >
                              0
                                ? "In Use"
                                : "Empty"}
                            </span>

                          </td>

                          {/* ACTIONS */}

                          <td
                            style={
                              tdStyle
                            }
                          >

                            <div
                              style={{
                                display:
                                  "flex",
                                gap: "8px",
                              }}
                            >

                              <button
                                type="button"
                                onClick={() =>
                                  handleEdit(
                                    category
                                  )
                                }
                                disabled={
                                  isDeleting
                                }
                                style={{
                                  padding:
                                    "7px 13px",
                                  background:
                                    "#dbeafe",
                                  color:
                                    "#1d4ed8",
                                  border:
                                    "none",
                                  borderRadius:
                                    "6px",
                                  cursor:
                                    isDeleting
                                      ? "not-allowed"
                                      : "pointer",
                                  fontSize:
                                    "13px",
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
                                    category
                                  )
                                }
                                disabled={
                                  isDeleting ||
                                  bookCount >
                                    0
                                }
                                title={
                                  bookCount >
                                  0
                                    ? "Cannot delete a category that is being used by books."
                                    : "Delete category"
                                }
                                style={{
                                  padding:
                                    "7px 13px",
                                  background:
                                    bookCount >
                                    0
                                      ? "#f3f4f6"
                                      : "#fee2e2",
                                  color:
                                    bookCount >
                                    0
                                      ? "#9ca3af"
                                      : "#b91c1c",
                                  border:
                                    "none",
                                  borderRadius:
                                    "6px",
                                  cursor:
                                    bookCount >
                                    0 ||
                                    isDeleting
                                      ? "not-allowed"
                                      : "pointer",
                                  fontSize:
                                    "13px",
                                  fontWeight:
                                    "600",
                                }}
                              >
                                {isDeleting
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

// ==========================================
// STYLES
// ==========================================

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontWeight: "600",
  color: "#374151",
  fontSize: "14px",
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "14px",
  background: "white",
  color: "#111827",
  outline: "none",
};

const thStyle = {
  textAlign: "left",
  padding: "15px 18px",
  borderBottom:
    "1px solid #e5e7eb",
  color: "#374151",
  fontSize: "13px",
  fontWeight: "600",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "16px 18px",
  fontSize: "14px",
  color: "#374151",
  verticalAlign: "middle",
};

const statCardStyle = {
  background: "white",
  borderRadius: "12px",
  padding: "20px",
  display: "flex",
  alignItems: "center",
  gap: "15px",
  boxShadow:
    "0 3px 15px rgba(0,0,0,0.06)",
};

const statIconStyle = {
  width: "42px",
  height: "42px",
  borderRadius: "10px",
  background: "#eff6ff",
  color: "#2563eb",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "18px",
  fontWeight: "700",
};

const statLabelStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "13px",
};

const statValueStyle = {
  margin: "3px 0 0",
  color: "#111827",
  fontSize: "24px",
};

export default Categories;
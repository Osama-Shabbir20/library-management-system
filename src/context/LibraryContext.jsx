// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Global Library Context & State Management
// ========================================================================

import { createContext, useContext, useState, useEffect } from "react";
import { BOOKS as INITIAL_BOOKS, CATEGORIES as INITIAL_CATEGORIES } from "../data/libraryData";

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  // Books catalog state (allows Admin to add/edit/delete books dynamically)
  const [books, setBooks] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_books");
    return saved ? JSON.parse(saved) : INITIAL_BOOKS;
  });

  // Categories list
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_categories");
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  // Current logged in user (Default demo patron)
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_user");
    return saved
      ? JSON.parse(saved)
      : {
          id: "USR-GWD-8842",
          name: "Osama Shabbir Baloch",
          email: "osama.baloch@gwadar.edu.pk",
          membershipId: "GWD-2026-8842",
          memberSince: "January 2024",
          role: "patron", // 'patron' | 'researcher' | 'admin'
          department: "Maritime & Computer Sciences",
          phone: "+92 321 9876543",
          status: "Active Citizen Scholar",
          borrowingLimit: 5,
        };
  });

  // Saved / Wishlist books
  const [savedBookIds, setSavedBookIds] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_saved");
    return saved ? JSON.parse(saved) : ["sayad-ganj", "gwadar-maritime-heritage"];
  });

  // Active Borrowed Books
  const [borrowedBooks, setBorrowedBooks] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_borrowed");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "BOR-101",
            bookId: "sayad-ganj",
            title: "Sayad Ganj (سید گنج)",
            author: "Syed Zahoor Shah Hashmi",
            category: "Balochi Literature & Linguistics",
            shelfLocation: "Special Archive – Vault SA-01",
            borrowDate: "2026-11-20",
            dueDate: "2026-12-05",
            status: "active",
            isOverdue: false,
          },
          {
            id: "BOR-102",
            bookId: "modern-artificial-intelligence",
            title: "Artificial Intelligence: Foundations & Modern Applications",
            author: "Prof. Tariq Mahmud & Dr. Aisha Siddiqui",
            category: "Computer Science & Technology",
            shelfLocation: "Hall C – Tech Annex 310",
            borrowDate: "2026-11-15",
            dueDate: "2026-11-30",
            status: "active",
            isOverdue: false,
          },
        ];
  });

  // Reading History (e-books opened)
  const [readingHistory, setReadingHistory] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_reading_history");
    return saved
      ? JSON.parse(saved)
      : [
          {
            bookId: "sayad-ganj",
            title: "Sayad Ganj (سید گنج)",
            author: "Syed Zahoor Shah Hashmi",
            lastReadDate: "2026-11-29",
            lastPage: 4,
            totalPages: 874,
            progressPercent: 12,
          },
          {
            bookId: "gwadar-maritime-heritage",
            title: "Gwadar: Maritime Crossroads of the Arabian Sea",
            author: "Dr. Mir Aslam Baloch",
            lastReadDate: "2026-11-27",
            lastPage: 38,
            totalPages: 412,
            progressPercent: 9,
          },
        ];
  });

  // Digital Reader Bookmarks
  const [bookmarks, setBookmarks] = useState(() => {
    const saved = localStorage.getItem("hashmi_library_bookmarks");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "BM-1",
            bookId: "sayad-ganj",
            bookTitle: "Sayad Ganj (سید گنج)",
            pageNumber: 4,
            note: "Gwadar etymology & Gate of the Wind definition",
            timestamp: "2026-11-29 14:30",
          },
          {
            id: "BM-2",
            bookId: "gwadar-maritime-heritage",
            bookTitle: "Gwadar: Maritime Crossroads of the Arabian Sea",
            pageNumber: 2,
            note: "Dhow building craft of Makrani shipwrights",
            timestamp: "2026-11-27 16:15",
          },
        ];
  });

  // Active book details modal target
  const [selectedBook, setSelectedBook] = useState(null);

  // Global search input and category filter
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("all");

  // Toast notification state
  const [toasts, setToasts] = useState([]);

  // Persist state to LocalStorage
  useEffect(() => {
    localStorage.setItem("hashmi_library_books", JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem("hashmi_library_saved", JSON.stringify(savedBookIds));
  }, [savedBookIds]);

  useEffect(() => {
    localStorage.setItem("hashmi_library_borrowed", JSON.stringify(borrowedBooks));
  }, [borrowedBooks]);

  useEffect(() => {
    localStorage.setItem("hashmi_library_reading_history", JSON.stringify(readingHistory));
  }, [readingHistory]);

  useEffect(() => {
    localStorage.setItem("hashmi_library_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("hashmi_library_user", JSON.stringify(currentUser));
  }, [currentUser]);

  // Toast Trigger Helper
  const showToast = (message, type = "success") => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Toggle Save / Wishlist
  const toggleSaveBook = (bookId) => {
    if (savedBookIds.includes(bookId)) {
      setSavedBookIds((prev) => prev.filter((id) => id !== bookId));
      showToast("Removed from your saved library collection", "info");
    } else {
      setSavedBookIds((prev) => [...prev, bookId]);
      showToast("Saved to your personal reading list", "success");
    }
  };

  // Borrow Book Handler
  const borrowBook = (bookId, days = 14) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (!targetBook) return;

    if (targetBook.availableCopies <= 0) {
      showToast("All physical copies are currently checked out. You can read online!", "warning");
      return;
    }

    const alreadyBorrowed = borrowedBooks.some((b) => b.bookId === bookId && b.status === "active");
    if (alreadyBorrowed) {
      showToast("You already have an active loan for this book", "warning");
      return;
    }

    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + days);

    const newBorrow = {
      id: `BOR-${Date.now().toString().slice(-4)}`,
      bookId,
      title: targetBook.title,
      author: targetBook.author,
      category: targetBook.categoryName,
      shelfLocation: targetBook.shelfLocation,
      borrowDate: borrowDate.toISOString().split("T")[0],
      dueDate: dueDate.toISOString().split("T")[0],
      status: "active",
      isOverdue: false,
    };

    setBorrowedBooks((prev) => [newBorrow, ...prev]);

    // Decrement available copies
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
      )
    );

    showToast(`Successfully issued '${targetBook.title}' to your patron card!`, "success");
  };

  // Return Book Handler
  const returnBook = (borrowId) => {
    const record = borrowedBooks.find((b) => b.id === borrowId);
    if (!record) return;

    setBorrowedBooks((prev) =>
      prev.map((b) => (b.id === borrowId ? { ...b, status: "returned", returnDate: new Date().toISOString().split("T")[0] } : b))
    );

    setBooks((prev) =>
      prev.map((b) =>
        b.id === record.bookId ? { ...b, availableCopies: b.availableCopies + 1 } : b
      )
    );

    showToast(`Book '${record.title}' returned successfully to Gwadar Library desk`, "success");
  };

  // Renew Loan Handler
  const renewBook = (borrowId) => {
    setBorrowedBooks((prev) =>
      prev.map((b) => {
        if (b.id === borrowId) {
          const currentDue = new Date(b.dueDate);
          currentDue.setDate(currentDue.getDate() + 14);
          return { ...b, dueDate: currentDue.toISOString().split("T")[0] };
        }
        return b;
      })
    );
    showToast("Loan extended for 14 additional days!", "success");
  };

  // Track Reading Progress
  const updateReadingProgress = (bookId, page, totalPages) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (!targetBook) return;

    const progressPercent = Math.min(100, Math.round((page / totalPages) * 100));

    setReadingHistory((prev) => {
      const filtered = prev.filter((item) => item.bookId !== bookId);
      return [
        {
          bookId,
          title: targetBook.title,
          author: targetBook.author,
          lastReadDate: new Date().toISOString().split("T")[0],
          lastPage: page,
          totalPages,
          progressPercent,
        },
        ...filtered,
      ];
    });
  };

  // Add / Remove Bookmark
  const addBookmark = (bookId, bookTitle, pageNumber, note = "") => {
    const newBm = {
      id: `BM-${Date.now()}`,
      bookId,
      bookTitle,
      pageNumber,
      note: note || `Bookmark at Page ${pageNumber}`,
      timestamp: new Date().toLocaleString(),
    };
    setBookmarks((prev) => [newBm, ...prev]);
    showToast(`Bookmarked page ${pageNumber}!`, "success");
  };

  const removeBookmark = (bookmarkId) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
    showToast("Bookmark removed", "info");
  };

  // Admin Actions: Add New Book
  const addBook = (newBookData) => {
    const id = newBookData.id || `book-${Date.now()}`;
    const completeBook = {
      id,
      rating: 4.8,
      reviewsCount: 1,
      isFeatured: false,
      isDigital: true,
      isPhysical: true,
      pages: 350,
      fileSize: "18.5 MB",
      coverImage:
        newBookData.coverImage ||
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80",
      ...newBookData,
    };
    setBooks((prev) => [completeBook, ...prev]);
    showToast(`Book '${completeBook.title}' successfully cataloged into collection!`, "success");
    return completeBook;
  };

  // Admin Actions: Delete Book
  const deleteBook = (bookId) => {
    const target = books.find((b) => b.id === bookId);
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    showToast(`Removed '${target ? target.title : "Book"}' from library catalog`, "info");
  };

  return (
    <LibraryContext.Provider
      value={{
        books,
        categories,
        currentUser,
        setCurrentUser,
        savedBookIds,
        toggleSaveBook,
        borrowedBooks,
        borrowBook,
        returnBook,
        renewBook,
        readingHistory,
        updateReadingProgress,
        bookmarks,
        addBookmark,
        removeBookmark,
        selectedBook,
        setSelectedBook,
        searchQuery,
        setSearchQuery,
        activeCategoryFilter,
        setActiveCategoryFilter,
        toasts,
        showToast,
        removeToast,
        addBook,
        deleteBook,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error("useLibrary must be used within a LibraryProvider");
  }
  return context;
}

// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Primary Application Shell & Routing Configuration
// ========================================================================

import { Routes, Route, useLocation } from "react-router-dom";
import { LibraryProvider, useLibrary } from "./context/LibraryContext";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BookDetailsModal from "./components/BookDetailsModal";
import Toast from "./components/Toast";

// Pages
import Home from "./pages/Home";
import BrowseBooks from "./pages/BrowseBooks";
import DigitalReader from "./pages/DigitalReader";
import CategoriesPage from "./pages/CategoriesPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import UserAccount from "./pages/UserAccount";
import AdminDashboard from "./pages/AdminDashboard";

function MainAppShell() {
  const { selectedBook, setSelectedBook } = useLibrary();
  const location = useLocation();

  // Hide global navbar and footer on distraction-free reader screen or admin portal
  const isReaderView = location.pathname.startsWith("/reader/");
  const isAdminView = location.pathname.startsWith("/admin");

  return (
    <div className="library-app-root">
      {/* Toast Notification Container */}
      <Toast />

      {/* Global Public Navbar */}
      {!isReaderView && !isAdminView && <Navbar />}

      {/* Application Main Route Canvas */}
      <div className={`main-content-flow ${isReaderView ? "reader-mode-active" : ""}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<BrowseBooks />} />
          <Route path="/books" element={<BrowseBooks />} />
          <Route path="/ebooks" element={<BrowseBooks />} />
          <Route path="/reader/:id" element={<DigitalReader />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/account" element={<UserAccount />} />
          <Route path="/admin" element={<AdminDashboard />} />
          {/* Catch-all fallback */}
          <Route path="*" element={<Home />} />
        </Routes>
      </div>

      {/* Global Book Details Modal */}
      {selectedBook && (
        <BookDetailsModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}

      {/* Global Public Footer */}
      {!isReaderView && !isAdminView && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <LibraryProvider>
      <MainAppShell />
    </LibraryProvider>
  );
}

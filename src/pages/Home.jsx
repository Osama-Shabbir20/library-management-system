// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Modern Public Library Landing Page
// ========================================================================

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import { LIBRARY_INFO, LIBRARY_STATS, UPCOMING_EVENTS, TESTIMONIALS } from "../data/libraryData";
import BookCard from "../components/BookCard";

export default function Home() {
  const { books, categories, setSearchQuery, setActiveCategoryFilter, setSelectedBook } = useLibrary();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const navigate = useNavigate();

  const handleHeroSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchTerm);
    if (selectedCat !== "all") {
      setActiveCategoryFilter(selectedCat);
    }
    navigate("/browse");
  };

  const featuredBooks = books.filter((b) => b.isFeatured).slice(0, 4);
  const recentlyAddedBooks = books.slice(0, 6);
  const popularCategories = categories.slice(0, 8);

  return (
    <div className="home-page">
      {/* ================================================================
          1. HERO SECTION
      ================================================================ */}
      <section className="hero-section">
        <div className="hero-bg-overlay" />
        <div className="container hero-container">
          <div className="hero-badge animate-fade-in">
            <span className="badge-glow">✦</span>
            <span>Gateway to Coastal & Digital Knowledge • Gwadar, Balochistan</span>
          </div>

          {/* Official Emblem & Logo Showcase */}
          <div className="hero-logo-showcase animate-scale-in">
            <img
              src="/logo.png"
              alt="Syed Zahoor Shah Hashmi Digital Library Gwadar Official Logo"
              className="hero-official-logo"
            />
          </div>

          <h1 className="hero-title animate-slide-up">
            Explore Knowledge.
            <br />
            <span className="text-gradient-teal">Discover Books.</span>
            <br />
            Learn Without Limits.
          </h1>

          <p className="hero-urdu-subtitle animate-slide-up">
            سید ظہور شاہ ہاشمی ڈیجیٹل لائبریری – علم و آگہی کا سمندری مینار
          </p>

          <p className="hero-description animate-slide-up">
            A state-of-the-art public digital repository dedicated to the intellectual legacy of <strong>Syed Zahoor Shah Hashmi</strong>. Providing modern academic access, CSS resources, Balochi linguistic heritage, and global science collections to the readers of Gwadar.
          </p>

          {/* Interactive Hero Search Bar */}
          <form onSubmit={handleHeroSearch} className="hero-search-box animate-scale-in">
            <div className="search-input-group">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by title, author, Sayad Ganj keywords, or ISBN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="hero-search-input"
              />
            </div>

            <div className="search-category-select">
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="hero-select"
                aria-label="Filter by category"
              >
                <option value="all">All Departments</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-hero-search">
              Search Catalog
            </button>
          </form>

          {/* Quick Filter Tags */}
          <div className="hero-quick-tags">
            <span className="quick-label">Trending:</span>
            <button type="button" onClick={() => { setSearchQuery("Sayad Ganj"); navigate("/browse"); }} className="quick-tag">
              📜 Sayad Ganj
            </button>
            <button type="button" onClick={() => { setSearchQuery("CSS"); navigate("/browse"); }} className="quick-tag">
              🎯 CSS / PMS Prep
            </button>
            <button type="button" onClick={() => { setSearchQuery("Gwadar Maritime"); navigate("/browse"); }} className="quick-tag">
              ⚓ Gwadar History
            </button>
            <button type="button" onClick={() => { setSearchQuery("Artificial Intelligence"); navigate("/browse"); }} className="quick-tag">
              💻 AI & Tech
            </button>
            <button type="button" onClick={() => { setSearchQuery("Iqbal"); navigate("/browse"); }} className="quick-tag">
              ✒️ Urdu Poetry
            </button>
          </div>

          {/* Hero CTAs */}
          <div className="hero-action-buttons">
            <Link to="/browse" className="btn btn-primary btn-lg">
              Explore Library Catalog ➔
            </Link>
            <Link to="/ebooks" className="btn btn-outline-white btn-lg">
              📖 Read E-Books Online
            </Link>
            <Link to="/about" className="btn btn-ghost-white btn-lg">
              About Syed Hashmi ℹ
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. KEY STATISTICS STRIP
      ================================================================ */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-icon">📚</span>
              <div className="stat-number">{LIBRARY_STATS.totalVolumes}</div>
              <div className="stat-label">Physical Volumes & Rare Texts</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">💻</span>
              <div className="stat-number">{LIBRARY_STATS.digitalEBooks}</div>
              <div className="stat-label">Digital E-Books & Open Papers</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">👥</span>
              <div className="stat-number">{LIBRARY_STATS.activeMembers}</div>
              <div className="stat-label">Registered Student & Public Readers</div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">📜</span>
              <div className="stat-number">{LIBRARY_STATS.rareManuscripts}</div>
              <div className="stat-label">Balochi & Coastal Manuscripts</div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          3. FEATURED MASTERPIECES
      ================================================================ */}
      <section className="section-padding bg-light">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curated Selection</span>
              <h2 className="section-title">Featured Library Collections</h2>
              <p className="section-subtitle">
                Landmark literary works, groundbreaking regional surveys, and high-demand academic books available in both print and digital format.
              </p>
            </div>
            <Link to="/browse" className="view-all-link">
              View Complete Catalog ➔
            </Link>
          </div>

          <div className="books-grid">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} book={book} onOpenDetails={setSelectedBook} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          4. POPULAR CATEGORIES
      ================================================================ */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Disciplines & Departments</span>
            <h2 className="section-title">Explore Knowledge by Category</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              From the rare linguistic corpus of Sayad Hashmi to artificial intelligence and Islamic jurisprudence, our digital shelves span twelve rich departments.
            </p>
          </div>

          <div className="categories-grid">
            {popularCategories.map((cat) => (
              <div
                key={cat.id}
                className="category-card"
                onClick={() => {
                  setActiveCategoryFilter(cat.id);
                  navigate("/browse");
                }}
              >
                <div className="category-icon-box" style={{ backgroundColor: `${cat.color}15`, color: cat.color }}>
                  {cat.icon}
                </div>
                <h3 className="category-title">{cat.name}</h3>
                <span className="category-urdu">{cat.nameUrdu}</span>
                <p className="category-desc">{cat.description}</p>
                <div className="category-footer">
                  <span className="category-count">{cat.bookCount.toLocaleString()} Volumes</span>
                  <span className="category-arrow">➔</span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/categories" className="btn btn-outline btn-lg">
              View All 12 Library Categories ➔
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          5. SYED ZAHOOR SHAH HASHMI TRIBUTE CORNER
      ================================================================ */}
      <section className="tribute-section">
        <div className="container tribute-container">
          <div className="tribute-visual">
            <div className="portrait-frame">
              <img
                src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80"
                alt="Sayad Ganj Lexicon Archive"
                className="tribute-img"
              />
              <div className="portrait-caption">
                <strong>Syed Zahoor Shah Hashmi</strong>
                <span>Born in Gwadar (1926 – 1978) • Father of Balochi Lexicography</span>
              </div>
            </div>
          </div>

          <div className="tribute-content">
            <span className="tribute-eyebrow">Our Namesake & Cultural Anchor</span>
            <h2 className="tribute-title">The Legacy of Syed Zahoor Shah Hashmi</h2>
            <p className="tribute-urdu">
              "زندگیں قوم وتی زبان ءَ گوں زندگ انت"
              <br />
              <small>(A living nation survives through the vitality of its language)</small>
            </p>
            <p className="tribute-text">
              Born on April 21, 1926 in the seaside quarter of Gwadar, Syed Zahoor Shah Hashmi dedicated his life to researching, codifying, and elevating Balochi literature to modern academic standards. His monumental thirty-year dictionary, <em>Sayad Ganj</em>, alongside master poetic anthologies like <em>Sistagēn Dastūn</em> and <em>Angan</em>, established the foundation upon which modern Balochi scholarship rests.
            </p>
            <p className="tribute-text">
              This digital library preserves his handwritten manuscripts, rare first editions, and oral audio recordings, making them accessible to scholars worldwide.
            </p>
            <div className="tribute-actions">
              <button
                onClick={() => {
                  const sayadBook = books.find((b) => b.id === "sayad-ganj");
                  if (sayadBook) setSelectedBook(sayadBook);
                }}
                className="btn btn-teal btn-lg"
              >
                📜 Explore Sayad Ganj (سید گنج)
              </button>
              <Link to="/about" className="btn btn-outline-white btn-lg">
                Read Full Biography ➔
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          6. RECENTLY ADDED BOOKS
      ================================================================ */}
      <section className="section-padding bg-light">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">New In Catalog</span>
              <h2 className="section-title">Recently Added Acquisitions</h2>
              <p className="section-subtitle">
                Latest research monographs, technology guides, competitive examination texts, and illustrated children's editions.
              </p>
            </div>
            <Link to="/browse?sort=newest" className="view-all-link">
              Explore All New Additions ➔
            </Link>
          </div>

          <div className="books-grid">
            {recentlyAddedBooks.map((book) => (
              <BookCard key={book.id} book={book} onOpenDetails={setSelectedBook} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          7. PATRON SERVICES & DIGITAL LAB FACILITIES
      ================================================================ */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Empowering Gwadar</span>
            <h2 className="section-title">Public Facilities & Reader Services</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Equipped with world-class facilities designed for researchers, CSS candidates, school children, and lifelong learners.
            </p>
          </div>

          <div className="facilities-grid">
            <div className="facility-card">
              <div className="facility-icon">💻</div>
              <h3>High-Speed Digital Research Lab</h3>
              <p>75 modern workstations with dedicated gigabit optical fiber, JSTOR subscriptions, and HEC Digital Library database access.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon">🎯</div>
              <h3>CSS, PMS & Civil Service Centre</h3>
              <p>Specialized study alcoves, updated Pakistan Affairs archives, current affairs periodicals, and weekly mock assessment sessions.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon">📖</div>
              <h3>Quiet Reading & Scholar Halls</h3>
              <p>Soundproof individual carrels, ergonomic seating, dedicated female reading atrium, and natural oceanfront daylight reading lounges.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon">🎨</div>
              <h3>Junior Discovery & STEM Wing</h3>
              <p>Interactive learning tablets, bilingual Balochi-Urdu folktales, coding clubs, and weekend storytelling hours for Gwadar youth.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon">📜</div>
              <h3>Manuscript & Rare Book Archive</h3>
              <p>Climate-controlled preservation vault housing ancient regional treaties, dhow logbooks, and original poetical manuscripts.</p>
            </div>
            <div className="facility-card">
              <div className="facility-icon">☕</div>
              <h3>Library Cafe & Discussion Terrace</h3>
              <p>Outdoor sea-breeze terrace overlooking Marine Drive for academic debates, book club meetups, and quiet intellectual respite.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          8. UPCOMING COMMUNITY WORKSHOPS & EVENTS
      ================================================================ */}
      <section className="section-padding bg-navy text-white">
        <div className="container">
          <div className="section-header text-white">
            <div>
              <span className="section-eyebrow text-teal">Community Programs</span>
              <h2 className="section-title text-white">Upcoming Library Events</h2>
              <p className="section-subtitle text-slate-300">
                Join free public seminars, author discussions, and youth mentorship workshops at our Marine Drive campus.
              </p>
            </div>
            <Link to="/contact" className="view-all-link text-teal">
              View Calendar & Register ➔
            </Link>
          </div>

          <div className="events-grid">
            {UPCOMING_EVENTS.map((event) => (
              <div key={event.id} className="event-card">
                <div className="event-badge">{event.badge}</div>
                <div className="event-category">{event.category}</div>
                <h3 className="event-title">{event.title}</h3>
                <div className="event-meta">
                  <span>📅 {event.date}</span>
                  <span>🕒 {event.time}</span>
                  <span>📍 {event.venue}</span>
                  <span>🎙️ Led by: {event.instructor}</span>
                </div>
                <button
                  onClick={() => alert(`Seat registered for ${event.title}! Please bring your Patron ID on the day.`)}
                  className="btn btn-teal btn-sm btn-block mt-4"
                >
                  Reserve Your Seat
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          9. COMMUNITY TESTIMONIALS
      ================================================================ */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Voices of Gwadar</span>
            <h2 className="section-title">What Our Patrons Say</h2>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="testimonial-card">
                <p className="testimonial-quote">"{t.quote}"</p>
                <div className="testimonial-author-row">
                  <img src={t.avatar} alt={t.author} className="author-avatar" />
                  <div>
                    <h4 className="author-name">{t.author}</h4>
                    <span className="author-role">{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          10. CALL TO ACTION STRIP
      ================================================================ */}
      <section className="cta-section">
        <div className="container cta-container">
          <div className="cta-content">
            <h2 className="cta-title">Become a Registered Member of Gwadar Digital Library</h2>
            <p className="cta-desc">
              Borrow books, access online e-readers from home, reserve study carrels, and join our scholarly community. Membership is free for all students and citizens.
            </p>
          </div>
          <div className="cta-actions">
            <Link to="/account" className="btn btn-primary btn-lg">
              Get Your Digital Patron Card ➔
            </Link>
            <Link to="/browse" className="btn btn-outline btn-lg">
              Explore Library Catalog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

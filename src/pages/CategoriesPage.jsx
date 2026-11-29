// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Comprehensive Library Categories Page
// ========================================================================

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";

export default function CategoriesPage() {
  const { categories, books, setActiveCategoryFilter } = useLibrary();
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const filteredCategories = categories.filter((cat) => {
    const q = searchTerm.toLowerCase();
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.nameUrdu.includes(q) ||
      cat.description.toLowerCase().includes(q)
    );
  });

  const handleCategorySelect = (categoryId) => {
    setActiveCategoryFilter(categoryId);
    navigate(`/browse?category=${categoryId}`);
  };

  return (
    <div className="categories-page">
      {/* Category Banner */}
      <section className="catalog-header-banner">
        <div className="container">
          <div className="catalog-breadcrumb">
            <Link to="/">Home</Link> / <span className="active">Disciplines & Categories</span>
          </div>
          <h1 className="catalog-heading">Library Departments & Disciplines</h1>
          <p className="catalog-lead">
            Curated collections spanning twelve academic and cultural fields, from the classical Balochi corpus of Syed Zahoor Shah Hashmi to modern computer engineering and oceanography.
          </p>

          {/* Quick Category Filter Input */}
          <div className="max-w-md mt-6">
            <input
              type="text"
              placeholder="Filter categories (e.g. Balochi, History, Science, CSS)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="quick-search-input bg-white text-slate-800"
            />
          </div>
        </div>
      </section>

      {/* Main Grid of 12 Categories */}
      <section className="section-padding">
        <div className="container">
          <div className="categories-full-grid">
            {filteredCategories.map((cat) => {
              // Count matching books in current collection
              const actualBookCount = books.filter((b) => b.category === cat.id).length;

              return (
                <div
                  key={cat.id}
                  className="category-detail-card animate-scale-in"
                  onClick={() => handleCategorySelect(cat.id)}
                >
                  <div className="cat-card-header">
                    <div
                      className="cat-card-icon"
                      style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                    >
                      {cat.icon}
                    </div>
                    <div className="cat-card-counts">
                      <span className="count-pill">{cat.bookCount.toLocaleString()} Titles</span>
                      <span className="live-pill">{actualBookCount} in Catalog</span>
                    </div>
                  </div>

                  <h3 className="cat-card-title">{cat.name}</h3>
                  <span className="cat-card-urdu">{cat.nameUrdu}</span>

                  <p className="cat-card-description">{cat.description}</p>

                  <div className="cat-card-footer">
                    <div className="cat-shelf-tag">
                      <span className="shelf-pin">📍</span>
                      <span>{cat.shelf}</span>
                    </div>
                    <button className="btn-cat-arrow" title="Explore this category">
                      Browse ➔
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCategories.length === 0 && (
            <div className="empty-catalog-state text-center py-12">
              <p className="text-xl text-slate-600">No categories found matching "{searchTerm}".</p>
              <button onClick={() => setSearchTerm("")} className="btn btn-teal mt-4">
                View All Categories
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

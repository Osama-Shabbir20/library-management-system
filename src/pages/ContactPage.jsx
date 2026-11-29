// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Contact & Patron Helpdesk Page
// ========================================================================

import { useState } from "react";
import { Link } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import { LIBRARY_INFO } from "../data/libraryData";

export default function ContactPage() {
  const { showToast } = useLibrary();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    category: "general-inquiry",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast("Please fill in your name, email, and message", "warning");
      return;
    }
    setSubmitted(true);
    showToast("Your inquiry has been submitted to the Gwadar Library Desk!", "success");
    setFormData({
      name: "",
      email: "",
      phone: "",
      category: "general-inquiry",
      subject: "",
      message: "",
    });
  };

  return (
    <div className="contact-page">
      <section className="catalog-header-banner">
        <div className="container">
          <div className="catalog-breadcrumb">
            <Link to="/">Home</Link> / <span className="active">Contact & Helpdesk</span>
          </div>
          <h1 className="catalog-heading">Contact Library Desk</h1>
          <p className="catalog-lead">
            Have questions about book loans, Sayad Hashmi manuscripts, research carrel reservations, or student memberships? Our librarians in Gwadar are here to assist you.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container contact-grid-container">
          {/* Left: Contact Info & Desk Hours */}
          <div className="contact-info-column">
            <div className="contact-card">
              <span className="contact-icon">📍</span>
              <h3>Library Address</h3>
              <p>{LIBRARY_INFO.location}</p>
              <span className="contact-sub">Facing Marine Drive, Gwadar Coast</span>
            </div>

            <div className="contact-card">
              <span className="contact-icon">🕒</span>
              <h3>Opening Hours</h3>
              <p>{LIBRARY_INFO.hours}</p>
              <span className="contact-sub">24/7 Online E-Book Access Always Available</span>
            </div>

            <div className="contact-card">
              <span className="contact-icon">📞</span>
              <h3>Direct Telephone Lines</h3>
              <p>Reception & Circulation: {LIBRARY_INFO.phone}</p>
              <p>Sayad Hashmi Manuscript Archive: +92 86 9201205</p>
            </div>

            <div className="contact-card">
              <span className="contact-icon">✉️</span>
              <h3>Electronic Inquiries</h3>
              <p>General: {LIBRARY_INFO.email}</p>
              <p>Research & Inter-Library Loan: {LIBRARY_INFO.supportEmail}</p>
            </div>
          </div>

          {/* Right: Interactive Inquiry Form */}
          <div className="contact-form-column">
            <div className="contact-form-wrapper">
              <h2 className="form-heading">Send a Research or Library Inquiry</h2>
              <p className="form-subheading">
                Fill in the form below and our reference librarians will respond within one business day.
              </p>

              {submitted && (
                <div className="success-banner mb-6">
                  ✓ Thank you! Your request has been logged. Our Gwadar desk will reach out shortly.
                </div>
              )}

              <form onSubmit={handleSubmit} className="inquiry-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aslam Baloch"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. aslam@gwadar.edu.pk"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="form-control"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Contact Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+92 300 1234567"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>Inquiry Department</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="form-control"
                    >
                      <option value="general-inquiry">General Circulation & Loans</option>
                      <option value="sayad-hashmi-archive">Sayad Hashmi Manuscript Archive</option>
                      <option value="css-mentorship">CSS & Competitive Exam Centre</option>
                      <option value="digital-access">Digital Reader / E-Book Assistance</option>
                      <option value="membership">New Patron Registration</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    placeholder="Brief summary of your inquiry..."
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label>Message / Book Request Details *</label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Provide details about the book, manuscript, or facility you are seeking..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="form-control"
                  />
                </div>

                <button type="submit" className="btn btn-teal btn-lg btn-block">
                  Send Message to Library Desk ➔
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

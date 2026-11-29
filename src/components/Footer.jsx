// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// Comprehensive Public Library Footer
// ========================================================================

import { Link } from "react-router-dom";
import { LIBRARY_INFO } from "../data/libraryData";

export default function Footer() {
  return (
    <footer className="library-footer">
      {/* Decorative Wave Accent */}
      <div className="footer-wave" />

      <div className="container footer-main">
        {/* Column 1: Identity & Legacy */}
        <div className="footer-col col-brand">
          <div className="footer-logo">
            <img
              src="/logo.png"
              alt="Syed Zahoor Shah Hashmi Digital Library Logo"
              className="footer-logo-img"
            />
            <div>
              <h2 className="footer-brand-title">Syed Zahoor Shah Hashmi</h2>
              <span className="footer-brand-subtitle">Digital Library – Gwadar</span>
            </div>
          </div>
          <p className="footer-urdu-tagline">
            سید ظہور شاہ ہاشمی ڈیجیٹل کتب جاہ – گوادر
          </p>
          <p className="footer-bio">
            Established to preserve the intellectual, linguistic, and cultural heritage of Gwadar and Balochistan, and to provide equal, unrestricted digital learning opportunities to students, researchers, youth, and global readers.
          </p>
          <div className="footer-social-icons">
            <a href="#twitter" aria-label="Twitter / X" className="social-icon">𝕏</a>
            <a href="#facebook" aria-label="Facebook" className="social-icon">f</a>
            <a href="#youtube" aria-label="YouTube Archive" className="social-icon">▶</a>
            <a href="#linkedin" aria-label="Research Network" className="social-icon">in</a>
            <a href="#email" aria-label="Contact Email" className="social-icon">✉</a>
          </div>
        </div>

        {/* Column 2: Digital Collections & Quick Links */}
        <div className="footer-col">
          <h3 className="footer-col-title">Digital Collections</h3>
          <ul className="footer-links">
            <li>
              <Link to="/browse?category=balochi-literature">Sayad Hashmi Balochi Corpus</Link>
            </li>
            <li>
              <Link to="/browse?category=history-heritage">Maritime History of Gwadar & Makran</Link>
            </li>
            <li>
              <Link to="/browse?category=islamic-studies">Islamic Sciences & Hadith Library</Link>
            </li>
            <li>
              <Link to="/browse?category=computer-science">Artificial Intelligence & Tech Lab</Link>
            </li>
            <li>
              <Link to="/browse?category=competitive-exams">CSS, PMS & Civil Service Resource Centre</Link>
            </li>
            <li>
              <Link to="/browse?category=children-books">Junior Reading & Bilingual Story Wing</Link>
            </li>
            <li>
              <Link to="/ebooks">Digital E-Books & Rare Manuscripts</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Patron Services */}
        <div className="footer-col">
          <h3 className="footer-col-title">Patron Services</h3>
          <ul className="footer-links">
            <li>
              <Link to="/account">Digital Patron Card & Borrowing</Link>
            </li>
            <li>
              <Link to="/about">High-Speed Research Terminal Lab</Link>
            </li>
            <li>
              <Link to="/about">HEC & National Digital Repository Access</Link>
            </li>
            <li>
              <Link to="/about">Inter-Library Loan & Reservation Desk</Link>
            </li>
            <li>
              <Link to="/contact">Study Hall Reservation & Audio Lab</Link>
            </li>
            <li>
              <Link to="/admin">Librarian Administrative Portal</Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Visit & Hours */}
        <div className="footer-col col-contact">
          <h3 className="footer-col-title">Library Information</h3>
          <div className="info-block">
            <span className="info-icon">📍</span>
            <div>
              <strong>Location:</strong>
              <p>{LIBRARY_INFO.location}</p>
            </div>
          </div>
          <div className="info-block">
            <span className="info-icon">🕒</span>
            <div>
              <strong>Opening Hours:</strong>
              <p>{LIBRARY_INFO.hours}</p>
            </div>
          </div>
          <div className="info-block">
            <span className="info-icon">📞</span>
            <div>
              <strong>Helpline & Desk:</strong>
              <p>{LIBRARY_INFO.phone}</p>
            </div>
          </div>
          <div className="info-block">
            <span className="info-icon">✉️</span>
            <div>
              <strong>Digital Inquiries:</strong>
              <p>{LIBRARY_INFO.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Affiliations */}
      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>© {new Date().getFullYear()} Syed Zahoor Shah Hashmi Digital Library – Gwadar, Balochistan. All Rights Reserved.</p>
          <div className="affiliations">
            <span>Supported by Culture & Tourism Department, Balochistan</span>
            <span className="divider">•</span>
            <span>Gwadar Development Authority Cultural Wing</span>
            <span className="divider">•</span>
            <span>Sayad Hashmi Academy Foundation</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

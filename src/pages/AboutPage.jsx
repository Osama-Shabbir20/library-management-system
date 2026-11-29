// ========================================================================
// SYED ZAHOOR SHAH HASHMI DIGITAL LIBRARY – GWADAR
// About Library & Biographical Heritage Page
// ========================================================================

import { Link } from "react-router-dom";
import { LIBRARY_INFO } from "../data/libraryData";

export default function AboutPage() {
  return (
    <div className="about-page">
      {/* Header Banner */}
      <section className="catalog-header-banner">
        <div className="container">
          <div className="catalog-breadcrumb">
            <Link to="/">Home</Link> / <span className="active">About Library</span>
          </div>
          <h1 className="catalog-heading">About Syed Zahoor Shah Hashmi Digital Library</h1>
          <p className="catalog-lead">
            An institution founded on the shores of Gwadar to illuminate minds, preserve indigenous languages, and empower a new generation of scholars and leaders.
          </p>
        </div>
      </section>

      {/* Main Section: The Life & Legacy of Syed Zahoor Shah Hashmi */}
      <section className="section-padding">
        <div className="container about-grid-container">
          <div className="about-text-column">
            <span className="section-eyebrow">The Patron Scholar</span>
            <h2 className="section-title">Syed Zahoor Shah Hashmi (1926 – 1978)</h2>
            <p className="about-urdu-quote">
              "علم ہما چم انت کہ انسان ءَ چہ تہاریاں در گیج انت ءُ روژنائی ءِ نیمگ ءَ رہنمائی کن انت"
            </p>
            <p className="about-paragraph">
              Born on <strong>April 21, 1926 in Gwadar</strong>, Syed Zahoor Shah Hashmi was a literary giant whose lifelong dedication established the foundational pillars of modern Balochi lexicography, linguistics, and literature. At a time when regional languages faced severe neglect, Hashmi traveled across remote settlements of Makran, Iranian Balochistan, the Gulf coast, and Karachi to record phonetic nuances, folklore, and archaic maritime vocabularies.
            </p>
            <p className="about-paragraph">
              His monumental 30-year labor culminated in <strong>Sayad Ganj (سید گنج)</strong>, the first comprehensive dictionary of the Balochi language, containing over 35,000 root words. In addition to lexicography, he penned profound collections of poetry including <em>Sistagēn Dastūn</em> and <em>Angan</em>, introducing the nuanced meters of the classical ghazal to modern Balochi verse.
            </p>
            <p className="about-paragraph">
              The <strong>Syed Zahoor Shah Hashmi Digital Library</strong> in Gwadar stands today as a living monument to his intellectual heroism, safeguarding his original manuscripts while offering Gwadar's youth access to the frontiers of modern science and artificial intelligence.
            </p>
          </div>

          <div className="about-visual-column">
            <div className="about-portrait-card">
              <img
                src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80"
                alt="Sayad Hashmi Archives"
                className="about-portrait-img"
              />
              <div className="about-portrait-meta">
                <h3>Syed Zahoor Shah Hashmi</h3>
                <span className="meta-dates">1926 (Gwadar) – 1978 (Karachi)</span>
                <p className="meta-works">Major Works: Sayad Ganj • Sistagēn Dastūn • Angan • Shāh Latīf Bhedī</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="section-padding bg-light">
        <div className="container">
          <div className="mission-vision-grid">
            <div className="mv-card">
              <div className="mv-icon">🎯</div>
              <h3>Our Library Mission</h3>
              <p>
                To provide free, universal, and equitable access to high-quality academic literature, digital databases, competitive examination resources, and coastal heritage records for all students, scholars, children, and citizens of Gwadar and Balochistan.
              </p>
            </div>
            <div className="mv-card">
              <div className="mv-icon">🔭</div>
              <h3>Our 2030 Vision</h3>
              <p>
                To stand as the leading coastal digital repository in the Arabian Sea region, connecting the intellectual vitality of Makran with global universities, research repositories, and digital archives through cutting-edge technology and community engagement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities & Services Grid */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Academic Infrastructure</span>
            <h2 className="section-title">Reading & Digital Research Facilities</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Designed with modern architectural aesthetics, acoustic insulation, natural sea lighting, and high-performance digital equipment.
            </p>
          </div>

          <div className="about-facilities-list">
            <div className="about-facility-item">
              <div className="facility-bullet">1</div>
              <div>
                <h4>75 High-Speed Research Terminals</h4>
                <p>Equipped with dual displays, gigabit fiber connection, and open subscriptions to IEEE Xplore, JSTOR, ScienceDirect, and HEC Digital Library.</p>
              </div>
            </div>

            <div className="about-facility-item">
              <div className="facility-bullet">2</div>
              <div>
                <h4>Civil Service & CSS Mentorship Hall</h4>
                <p>A quiet, focused preparation sanctuary with dedicated coaching roundtables, complete past paper vaults, and weekly simulated interviews.</p>
              </div>
            </div>

            <div className="about-facility-item">
              <div className="facility-bullet">3</div>
              <div>
                <h4>Dedicated Female Reading Atrium</h4>
                <p>A safe, comfortable, and well-lit private study space designed with modern amenities, child-nursing room, and female librarians on duty.</p>
              </div>
            </div>

            <div className="about-facility-item">
              <div className="facility-bullet">4</div>
              <div>
                <h4>Sayad Hashmi Manuscript Preservation Vault</h4>
                <p>A temperature and humidity-controlled archival vault preserving ancient nautical charts, palm-leaf treatises, and Syed Hashmi's handwritten lexicons.</p>
              </div>
            </div>

            <div className="about-facility-item">
              <div className="facility-bullet">5</div>
              <div>
                <h4>Junior Digital STEM & Folktale Lab</h4>
                <p>Equipped with coding tablets, tactile science models, and bilingual storytellers introducing Gwadar's children to coding, reading, and moral stories.</p>
              </div>
            </div>

            <div className="about-facility-item">
              <div className="facility-bullet">6</div>
              <div>
                <h4>Community Seafront Discussion Terrace</h4>
                <p>An open-air amphitheater overlooking the blue waters of Gwadar for literary symposiums, poetry recitals (Mushaira), and public seminars.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Location & Visiting Guide */}
      <section className="section-padding bg-navy text-white">
        <div className="container visiting-guide-container">
          <div>
            <span className="section-eyebrow text-teal">Plan Your Visit</span>
            <h2 className="section-title text-white">Location & Public Hours</h2>
            <p className="text-slate-300 mb-6">
              The library is situated along the historic Marine Drive waterfront, easily accessible by public transit and student shuttles from all parts of Gwadar city.
            </p>
            <div className="visiting-details">
              <div className="detail-row">
                <span className="detail-icon">📍</span>
                <div>
                  <strong>Campus Address:</strong>
                  <p>{LIBRARY_INFO.location}</p>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-icon">🕒</span>
                <div>
                  <strong>Hours of Service:</strong>
                  <p>{LIBRARY_INFO.hours}</p>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-icon">🎫</span>
                <div>
                  <strong>Admission & Membership:</strong>
                  <p>Public entry and reading hall access are free. Digital patron borrowing cards are issued free upon presenting CNIC or Student Card.</p>
                </div>
              </div>
            </div>
            <div className="mt-8 flex gap-4">
              <Link to="/contact" className="btn btn-teal btn-lg">
                Contact & Study Hall Booking
              </Link>
              <Link to="/account" className="btn btn-outline-white btn-lg">
                Register as Member ➔
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

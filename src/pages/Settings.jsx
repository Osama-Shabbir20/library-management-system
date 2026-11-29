import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import { db } from "../services/firebase";

function Settings() {

  // ======================================================
  // SETTINGS STATE
  // ======================================================

  const [settings, setSettings] = useState({
    libraryName: "Gwadar Digital Library",
    urduName: "گوادر ڈیجیٹل لائبریری",
    location: "Gwadar, Balochistan",
    country: "Pakistan",
    phone: "",
    email: "",
    loanPeriod: 14,
    description:
      "A digital library management system for managing books, members and library activities.",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  // ======================================================
  // LOAD SETTINGS
  // ======================================================

  useEffect(() => {

    const loadSettings = async () => {

      try {

        const settingsRef = doc(
          db,
          "settings",
          "library"
        );

        const snapshot =
          await getDoc(settingsRef);

        if (snapshot.exists()) {

          setSettings({
            ...settings,
            ...snapshot.data(),
          });

        }

      } catch (error) {

        console.error(
          "Settings loading error:",
          error
        );

        setError(
          "Unable to load library settings."
        );

      } finally {

        setLoading(false);

      }

    };

    loadSettings();

  }, []);


  // ======================================================
  // HANDLE INPUT
  // ======================================================

  const handleChange = (event) => {

    const {
      name,
      value,
    } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]:
        name === "loanPeriod"
          ? Number(value)
          : value,
    }));

    setMessage("");
    setError("");

  };


  // ======================================================
  // SAVE SETTINGS
  // ======================================================

  const handleSave = async (event) => {

    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {

      const settingsRef = doc(
        db,
        "settings",
        "library"
      );

      await setDoc(
        settingsRef,
        {
          ...settings,
          updatedAt:
            new Date().toISOString(),
        },
        {
          merge: true,
        }
      );

      setMessage(
        "Library settings saved successfully."
      );

    } catch (error) {

      console.error(
        "Settings save error:",
        error
      );

      setError(
        "Unable to save settings. Please try again."
      );

    } finally {

      setSaving(false);

    }

  };


  // ======================================================
  // RESET FORM
  // ======================================================

  const handleReset = () => {

    setSettings({
      libraryName:
        "Gwadar Digital Library",

      urduName:
        "گوادر ڈیجیٹل لائبریری",

      location:
        "Gwadar, Balochistan",

      country:
        "Pakistan",

      phone:
        "",

      email:
        "",

      loanPeriod:
        14,

      description:
        "A digital library management system for managing books, members and library activities.",
    });

    setMessage("");
    setError("");

  };


  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {

    return (

      <main className="main-content">

        <header className="topbar">

          <div>

            <div className="breadcrumb">
              Gwadar Digital Library
              <span>/</span>
              Settings
            </div>

            <h1>
              Library Settings
            </h1>

            <p>
              Configure your library information.
            </p>

          </div>

        </header>


        <div
          className="panel"
          style={{
            padding: "50px",
            textAlign: "center",
          }}
        >

          Loading settings...

        </div>

      </main>

    );

  }


  // ======================================================
  // PAGE
  // ======================================================

  return (

    <main className="main-content">


      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="topbar">

        <div>

          <div className="breadcrumb">

            Gwadar Digital Library

            <span>
              /
            </span>

            Settings

          </div>


          <h1>
            Library Settings
          </h1>


          <p>
            Manage your library information and
            borrowing preferences.
          </p>

        </div>


        <div className="admin-profile">

          <div className="avatar">
            A
          </div>

          <div>

            <strong>
              Administrator
            </strong>

            <small>
              Library Admin
            </small>

          </div>

        </div>

      </header>



      {/* ==================================================
          LIBRARY BANNER
      ================================================== */}

      <section className="library-banner">

        <div>

          <h1>
            {settings.libraryName}
          </h1>

          <p>
            {settings.description}
          </p>

          <span className="urdu">
            {settings.urduName}
          </span>

        </div>

      </section>



      {/* ==================================================
          SUCCESS MESSAGE
      ================================================== */}

      {message && (

        <div
          className="success-box"
          style={{
            marginBottom: "20px",
          }}
        >

          {message}

        </div>

      )}



      {/* ==================================================
          ERROR MESSAGE
      ================================================== */}

      {error && (

        <div
          className="danger-box"
          style={{
            marginBottom: "20px",
          }}
        >

          {error}

        </div>

      )}



      {/* ==================================================
          SETTINGS FORM
      ================================================== */}

      <form
        onSubmit={handleSave}
      >


        {/* =================================================
            BASIC INFORMATION
        ================================================= */}

        <section className="panel">

          <div className="panel-header">

            <div>

              <h2>
                Library Information
              </h2>

              <p>
                Basic information displayed
                throughout the system.
              </p>

            </div>

          </div>


          <div
            style={{
              padding: "25px",
              display: "grid",
              gridTemplateColumns:
                "repeat(2, minmax(0, 1fr))",
              gap: "20px",
            }}
          >


            {/* LIBRARY NAME */}

            <div>

              <label
                htmlFor="libraryName"
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Library Name
              </label>

              <input
                id="libraryName"
                name="libraryName"
                type="text"
                value={settings.libraryName}
                onChange={handleChange}
                placeholder="Library name"
                required
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />

            </div>



            {/* URDU NAME */}

            <div>

              <label
                htmlFor="urduName"
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Urdu Library Name
              </label>

              <input
                id="urduName"
                name="urduName"
                type="text"
                value={settings.urduName}
                onChange={handleChange}
                placeholder="گوادر ڈیجیٹل لائبریری"
                dir="rtl"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                  fontFamily:
                    '"Noto Naskh Arabic", serif',
                }}
              />

            </div>



            {/* LOCATION */}

            <div>

              <label
                htmlFor="location"
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Location
              </label>

              <input
                id="location"
                name="location"
                type="text"
                value={settings.location}
                onChange={handleChange}
                placeholder="Gwadar, Balochistan"
                required
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />

            </div>



            {/* COUNTRY */}

            <div>

              <label
                htmlFor="country"
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Country
              </label>

              <input
                id="country"
                name="country"
                type="text"
                value={settings.country}
                onChange={handleChange}
                placeholder="Pakistan"
                required
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />

            </div>



            {/* PHONE */}

            <div>

              <label
                htmlFor="phone"
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Contact Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={settings.phone}
                onChange={handleChange}
                placeholder="+92 300 0000000"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />

            </div>



            {/* EMAIL */}

            <div>

              <label
                htmlFor="email"
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="library@example.com"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />

            </div>

          </div>

        </section>



        {/* ==================================================
            LIBRARY POLICY
        ================================================== */}

        <section
          className="panel"
          style={{
            marginTop: "20px",
          }}
        >

          <div className="panel-header">

            <div>

              <h2>
                Borrowing Policy
              </h2>

              <p>
                Configure the default borrowing
                period for library members.
              </p>

            </div>

          </div>


          <div
            style={{
              padding: "25px",
            }}
          >

            <label
              htmlFor="loanPeriod"
              style={{
                display: "block",
                marginBottom: "7px",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              Default Loan Period
            </label>


            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                maxWidth: "350px",
              }}
            >

              <input
                id="loanPeriod"
                name="loanPeriod"
                type="number"
                min="1"
                max="365"
                value={settings.loanPeriod}
                onChange={handleChange}
                required
                style={{
                  width: "120px",
                  padding: "11px 13px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />

              <span
                style={{
                  color:
                    "var(--text-muted)",
                  fontSize: "13px",
                }}
              >
                days
              </span>

            </div>


            <div
              className="info-box"
              style={{
                marginTop: "15px",
              }}
            >

              Books issued through the system
              can use this period as the default
              due-date duration.

            </div>

          </div>

        </section>



        {/* ==================================================
            DESCRIPTION
        ================================================== */}

        <section
          className="panel"
          style={{
            marginTop: "20px",
          }}
        >

          <div className="panel-header">

            <div>

              <h2>
                Library Description
              </h2>

              <p>
                Description shown on the
                library information areas.
              </p>

            </div>

          </div>


          <div
            style={{
              padding: "25px",
            }}
          >

            <textarea
              name="description"
              value={settings.description}
              onChange={handleChange}
              rows="5"
              placeholder="Enter library description..."
              style={{
                width: "100%",
                padding: "12px 14px",
                border:
                  "1px solid var(--border)",
                borderRadius: "8px",
                resize: "vertical",
                lineHeight: "1.6",
              }}
            />

          </div>

        </section>



        {/* ==================================================
            ACTIONS
        ================================================== */}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "22px",
          }}
        >

          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: "11px 20px",
              border:
                "1px solid var(--border-dark)",
              borderRadius: "8px",
              background: "white",
              color: "var(--text)",
              fontWeight: "600",
            }}
          >
            Reset
          </button>


          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "11px 22px",
              borderRadius: "8px",
              color: "white",
              fontWeight: "600",
            }}
          >

            {saving
              ? "Saving..."
              : "Save Settings"}

          </button>

        </div>


      </form>

    </main>

  );

}

export default Settings;
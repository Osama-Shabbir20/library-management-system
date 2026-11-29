import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "../services/firebase";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // =====================================================
  // CHECK EXISTING LOGIN
  // =====================================================

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        (user) => {
          if (user) {
            onLogin(user);
          }
        }
      );

    return () => unsubscribe();
  }, [onLogin]);

  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim()) {
      setError(
        "Please enter your email address."
      );
      return;
    }

    if (!password) {
      setError(
        "Please enter your password."
      );
      return;
    }

    try {
      setLoading(true);

      const result =
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      onLogin(result.user);
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      let message =
        "Unable to login. Please try again.";

      if (
        error.code ===
        "auth/invalid-credential"
      ) {
        message =
          "Invalid email or password.";
      }

      if (
        error.code ===
        "auth/user-not-found"
      ) {
        message =
          "No account was found with this email.";
      }

      if (
        error.code ===
        "auth/wrong-password"
      ) {
        message =
          "Incorrect password.";
      }

      if (
        error.code ===
        "auth/invalid-email"
      ) {
        message =
          "Please enter a valid email address.";
      }

      if (
        error.code ===
        "auth/too-many-requests"
      ) {
        message =
          "Too many login attempts. Please try again later.";
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, #eaf7f6, #f5f8fb)",
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "white",
          borderRadius: "16px",
          boxShadow:
            "0 15px 45px rgba(0,0,0,0.10)",
          overflow: "hidden",
        }}
      >
        {/* =========================================
            BRAND
        ========================================= */}

        <div
          style={{
            textAlign: "center",
            padding:
              "35px 30px 20px",
          }}
        >
          <div
            style={{
              width: "62px",
              height: "62px",
              margin: "0 auto 15px",
              borderRadius: "14px",
              background:
                "var(--ocean, #087f8c)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: "800",
            }}
          >
            G
          </div>

          <h1
            style={{
              margin: "0",
              color:
                "var(--navy, #12343b)",
              fontSize: "25px",
            }}
          >
            Gwadar Digital Library
          </h1>

          <p
            style={{
              margin:
                "8px 0 0",
              color:
                "var(--text-muted, #6b7280)",
              fontSize: "13px",
            }}
          >
            Administrator Login
          </p>
        </div>

        {/* =========================================
            FORM
        ========================================= */}

        <form
          onSubmit={handleLogin}
          style={{
            padding:
              "10px 30px 35px",
          }}
        >
          {/* EMAIL */}

          <div
            style={{
              marginBottom: "18px",
            }}
          >
            <label
              style={{
                display: "block",
                marginBottom: "7px",
                fontSize: "13px",
                fontWeight: "600",
                color:
                  "var(--text-dark, #1f2937)",
              }}
            >
              Admin Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter admin email"
              autoComplete="email"
              disabled={loading}
              style={{
                width: "100%",
                boxSizing:
                  "border-box",
                padding: "12px",
                border:
                  "1px solid #d8dee4",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>

          {/* PASSWORD */}

          <div
            style={{
              marginBottom: "18px",
            }}
          >
            <label
              style={{
                display: "block",
                marginBottom: "7px",
                fontSize: "13px",
                fontWeight: "600",
                color:
                  "var(--text-dark, #1f2937)",
              }}
            >
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              placeholder="Enter password"
              autoComplete="current-password"
              disabled={loading}
              style={{
                width: "100%",
                boxSizing:
                  "border-box",
                padding: "12px",
                border:
                  "1px solid #d8dee4",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>

          {/* ERROR */}

          {error && (
            <div
              style={{
                marginBottom:
                  "18px",
                padding: "11px 13px",
                borderRadius: "8px",
                background:
                  "#fef2f2",
                border:
                  "1px solid #fecaca",
                color:
                  "#b91c1c",
                fontSize: "12px",
              }}
            >
              {error}
            </div>
          )}

          {/* LOGIN BUTTON */}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              border: "none",
              borderRadius: "8px",
              background:
                "var(--ocean, #087f8c)",
              color: "white",
              fontSize: "14px",
              fontWeight: "700",
              cursor: loading
                ? "not-allowed"
                : "pointer",
              opacity: loading
                ? 0.7
                : 1,
            }}
          >
            {loading
              ? "Signing in..."
              : "Sign In"}
          </button>

          {/* FOOTER */}

          <p
            style={{
              textAlign: "center",
              margin:
                "20px 0 0",
              color:
                "var(--text-muted, #6b7280)",
              fontSize: "11px",
            }}
          >
            Authorized administrators only
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;l
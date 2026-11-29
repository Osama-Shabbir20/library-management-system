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

function Members() {
  const [members, setMembers] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [formData, setFormData] = useState({
    memberId: "",
    name: "",
    email: "",
    phone: "",
    department: "",
    membershipType: "Student",
    status: "Active",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // LOAD MEMBERS
  // ==========================================

  useEffect(() => {
    setLoading(true);
    setError("");

    const membersRef = collection(db, "members");

    const unsubscribe = onSnapshot(
      membersRef,
      (snapshot) => {
        const membersData = snapshot.docs.map((member) => ({
          id: member.id,
          ...member.data(),
        }));

        setMembers(membersData);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading members:", err);

        setError(
          err?.message ||
            "Unable to load members from Firebase."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    setFormData({
      memberId: "",
      name: "",
      email: "",
      phone: "",
      department: "",
      membershipType: "Student",
      status: "Active",
    });

    setEditingMemberId(null);
    setShowForm(false);
    setSaving(false);
    setError("");
  };

  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  const handleAddMember = () => {
    resetForm();

    setShowForm(true);
    setMessage("");
    setError("");

    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 50);
  };

  // ==========================================
  // VALIDATE FORM
  // ==========================================

  const validateForm = () => {
    const memberId = formData.memberId.trim();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const department = formData.department.trim();

    if (!memberId) {
      return "Member ID is required.";
    }

    if (!name) {
      return "Full name is required.";
    }

    if (!email) {
      return "Email address is required.";
    }

    if (!department) {
      return "Department is required.";
    }

    // Basic email validation
    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return "Please enter a valid email address.";
    }

    // Basic phone validation
    if (phone) {
      const phonePattern =
        /^[0-9+\-\s()]{7,20}$/;

      if (!phonePattern.test(phone)) {
        return "Please enter a valid phone number.";
      }
    }

    return "";
  };

  // ==========================================
  // CHECK DUPLICATE MEMBER ID
  // ==========================================

  const isDuplicateMemberId = (memberId) => {
    const normalizedId =
      memberId.trim().toLowerCase();

    return members.some((member) => {
      if (
        editingMemberId &&
        member.id === editingMemberId
      ) {
        return false;
      }

      return (
        String(member.memberId || "")
          .trim()
          .toLowerCase() === normalizedId
      );
    });
  };

  // ==========================================
  // ADD / UPDATE MEMBER
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const normalizedMemberId =
      formData.memberId.trim();

    if (isDuplicateMemberId(normalizedMemberId)) {
      setError(
        `Member ID "${normalizedMemberId}" already exists. Please use a different Member ID.`
      );
      return;
    }

    setSaving(true);

    try {
      const memberData = {
        memberId: normalizedMemberId,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        department: formData.department.trim(),
        membershipType:
          formData.membershipType,
        status: formData.status,
      };

      // ======================================
      // UPDATE MEMBER
      // ======================================

      if (editingMemberId) {
        const memberRef = doc(
          db,
          "members",
          editingMemberId
        );

        await updateDoc(memberRef, {
          ...memberData,
          updatedAt: serverTimestamp(),
        });

        setMessage(
          `Member "${memberData.name}" was updated successfully.`
        );
      }

      // ======================================
      // ADD MEMBER
      // ======================================

      else {
        const memberRef = await addDoc(
          collection(db, "members"),
          {
            ...memberData,

            registrationDate:
              serverTimestamp(),

            createdAt:
              serverTimestamp(),

            updatedAt:
              serverTimestamp(),
          }
        );

        console.log(
          "MEMBER CREATED:",
          memberRef.id
        );

        setMessage(
          `Member "${memberData.name}" was added successfully.`
        );
      }

      // ======================================
      // RESET
      // ======================================

      setFormData({
        memberId: "",
        name: "",
        email: "",
        phone: "",
        department: "",
        membershipType: "Student",
        status: "Active",
      });

      setEditingMemberId(null);
      setShowForm(false);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error(
        "Error saving member:",
        err
      );

      setError(
        err?.message ||
          "Failed to save member."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // EDIT MEMBER
  // ==========================================

  const handleEdit = (member) => {
    setFormData({
      memberId: member.memberId || "",
      name: member.name || "",
      email: member.email || "",
      phone: member.phone || "",
      department: member.department || "",
      membershipType:
        member.membershipType || "Student",
      status: member.status || "Active",
    });

    setEditingMemberId(member.id);
    setShowForm(true);

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // DELETE MEMBER
  // ==========================================

  const handleDelete = async (member) => {
    if (!member?.id) {
      setError("Member document ID is missing.");
      return;
    }

    const memberName =
      member.name || "this member";

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${memberName}"?\n\nThis action cannot be undone.`
    );

    if (!confirmDelete) {
      return;
    }

    setDeletingId(member.id);
    setMessage("");
    setError("");

    try {
      await deleteDoc(
        doc(db, "members", member.id)
      );

      setMessage(
        `Member "${memberName}" was deleted successfully.`
      );
    } catch (err) {
      console.error(
        "Error deleting member:",
        err
      );

      setError(
        err?.message ||
          "Failed to delete member."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // FILTER MEMBERS
  // ==========================================

  const filteredMembers = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        !searchText ||
        String(member.memberId || "")
          .toLowerCase()
          .includes(searchText) ||
        String(member.name || "")
          .toLowerCase()
          .includes(searchText) ||
        String(member.email || "")
          .toLowerCase()
          .includes(searchText) ||
        String(member.phone || "")
          .toLowerCase()
          .includes(searchText) ||
        String(member.department || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        (member.status || "Active") ===
          statusFilter;

      const matchesType =
        typeFilter === "All" ||
        (member.membershipType ||
          "Student") === typeFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType
      );
    });
  }, [
    members,
    search,
    statusFilter,
    typeFilter,
  ]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalMembers = members.length;

  const activeMembers = members.filter(
    (member) =>
      (member.status || "Active") ===
      "Active"
  ).length;

  const inactiveMembers = members.filter(
    (member) =>
      member.status === "Inactive"
  ).length;

  const studentMembers = members.filter(
    (member) =>
      (member.membershipType ||
        "Student") === "Student"
  ).length;

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setTypeFilter("All");
  };

  const hasFilters =
    search ||
    statusFilter !== "All" ||
    typeFilter !== "All";

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="main-content">
      {/* ======================================
          TOP BAR
      ======================================= */}

      <header className="topbar">
        <div>
          <h1>Members</h1>

          <p>
            Manage registered library members
          </p>
        </div>

        <div className="admin-profile">
          <div className="avatar">
            M
          </div>

          <div>
            <strong>
              Library Admin
            </strong>

            <small>
              Member Management
            </small>
          </div>
        </div>
      </header>

      <section
        style={{
          padding: "0 0 30px",
        }}
      >
        {/* ======================================
            STATISTICS
        ======================================= */}

        <div
          className="stats-grid"
          style={{
            marginBottom: "22px",
          }}
        >
          <div className="stat-card">
            <div className="stat-icon blue">
              M
            </div>

            <div>
              <p>Total Members</p>

              <h2>
                {totalMembers}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              ✓
            </div>

            <div>
              <p>Active Members</p>

              <h2>
                {activeMembers}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              S
            </div>

            <div>
              <p>Students</p>

              <h2>
                {studentMembers}
              </h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              !
            </div>

            <div>
              <p>Inactive</p>

              <h2>
                {inactiveMembers}
              </h2>
            </div>
          </div>
        </div>

        {/* ======================================
            CONTROLS
        ======================================= */}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "15px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "10px",
              flex: 1,
              flexWrap: "wrap",
            }}
          >
            {/* SEARCH */}

            <input
              type="search"
              placeholder="Search by ID, name, email, phone..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              style={{
                width: "min(380px, 100%)",
                minHeight: "44px",
                padding: "0 14px",
                border:
                  "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "13px",
              }}
            />

            {/* STATUS FILTER */}

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value
                )
              }
              style={{
                minHeight: "44px",
                padding: "0 12px",
                border:
                  "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "13px",
                background: "white",
              }}
            >
              <option value="All">
                All Status
              </option>

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>
            </select>

            {/* TYPE FILTER */}

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(
                  e.target.value
                )
              }
              style={{
                minHeight: "44px",
                padding: "0 12px",
                border:
                  "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "13px",
                background: "white",
              }}
            >
              <option value="All">
                All Types
              </option>

              <option value="Student">
                Student
              </option>

              <option value="Teacher">
                Teacher
              </option>

              <option value="Staff">
                Staff
              </option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                style={{
                  minHeight: "44px",
                  padding: "0 14px",
                  border:
                    "1px solid var(--border)",
                  borderRadius: "8px",
                  background:
                    "white",
                  color:
                    "var(--text-muted)",
                  fontWeight: "600",
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* ADD BUTTON */}

          <button
            type="button"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                handleAddMember();
              }
            }}
            style={{
              minHeight: "44px",
              padding: "0 18px",
              background:
                "linear-gradient(135deg, var(--ocean), var(--teal))",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "600",
              boxShadow:
                "0 4px 12px rgba(23,107,135,0.18)",
            }}
          >
            {showForm
              ? "Close Form"
              : "+ Add Member"}
          </button>
        </div>

        {/* ======================================
            MESSAGES
        ======================================= */}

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

        {/* ======================================
            ADD / EDIT FORM
        ======================================= */}

        {showForm && (
          <div
            className="panel"
            style={{
              marginBottom: "22px",
            }}
          >
            <div className="panel-header">
              <div>
                <h2>
                  {editingMemberId
                    ? "Edit Member"
                    : "Add New Member"}
                </h2>

                <p>
                  {editingMemberId
                    ? "Update the member's information below."
                    : "Enter the member's information to register them."}
                </p>
              </div>
            </div>

            <div
              style={{
                padding: "24px",
              }}
            >
              <form
                onSubmit={handleSubmit}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(2, minmax(0, 1fr))",
                    gap: "20px",
                  }}
                >
                  {/* MEMBER ID */}

                  <div>
                    <label style={labelStyle}>
                      Member ID
                    </label>

                    <input
                      type="text"
                      name="memberId"
                      value={
                        formData.memberId
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="e.g. STU-001"
                      required
                      style={inputStyle}
                    />

                    <small
                      style={
                        helpTextStyle
                      }
                    >
                      Must be unique.
                    </small>
                  </div>

                  {/* NAME */}

                  <div>
                    <label style={labelStyle}>
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={
                        formData.name
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter full name"
                      required
                      style={inputStyle}
                    />
                  </div>

                  {/* EMAIL */}

                  <div>
                    <label style={labelStyle}>
                      Email Address
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={
                        formData.email
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="member@example.com"
                      required
                      style={inputStyle}
                    />
                  </div>

                  {/* PHONE */}

                  <div>
                    <label style={labelStyle}>
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={
                        formData.phone
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="03XX-XXXXXXX"
                      style={inputStyle}
                    />
                  </div>

                  {/* DEPARTMENT */}

                  <div>
                    <label style={labelStyle}>
                      Department
                    </label>

                    <input
                      type="text"
                      name="department"
                      value={
                        formData.department
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Software Engineering"
                      required
                      style={inputStyle}
                    />
                  </div>

                  {/* MEMBERSHIP TYPE */}

                  <div>
                    <label style={labelStyle}>
                      Membership Type
                    </label>

                    <select
                      name="membershipType"
                      value={
                        formData.membershipType
                      }
                      onChange={
                        handleChange
                      }
                      style={inputStyle}
                    >
                      <option value="Student">
                        Student
                      </option>

                      <option value="Teacher">
                        Teacher
                      </option>

                      <option value="Staff">
                        Staff
                      </option>
                    </select>
                  </div>

                  {/* STATUS */}

                  <div>
                    <label style={labelStyle}>
                      Status
                    </label>

                    <select
                      name="status"
                      value={
                        formData.status
                      }
                      onChange={
                        handleChange
                      }
                      style={inputStyle}
                    >
                      <option value="Active">
                        Active
                      </option>

                      <option value="Inactive">
                        Inactive
                      </option>
                    </select>
                  </div>
                </div>

                {/* BUTTONS */}

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    marginTop: "25px",
                  }}
                >
                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      padding:
                        "11px 22px",
                      background:
                        saving
                          ? "#94a3af"
                          : "var(--ocean)",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      fontWeight: "600",
                      cursor: saving
                        ? "not-allowed"
                        : "pointer",
                    }}
                  >
                    {saving
                      ? "Saving..."
                      : editingMemberId
                      ? "Update Member"
                      : "Save Member"}
                  </button>

                  <button
                    type="button"
                    onClick={
                      resetForm
                    }
                    disabled={saving}
                    style={{
                      padding:
                        "11px 22px",
                      background:
                        "#eef2f5",
                      color:
                        "var(--text)",
                      border:
                        "1px solid var(--border)",
                      borderRadius: "8px",
                      fontWeight: "600",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================
            MEMBERS TABLE
        ======================================= */}

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>
                Member List
              </h2>

              <p>
                Showing{" "}
                {filteredMembers.length} of{" "}
                {members.length} registered members
              </p>
            </div>

            <span
              style={{
                padding: "6px 11px",
                borderRadius: "20px",
                background:
                  "var(--info-light)",
                color:
                  "var(--info)",
                fontSize: "11px",
                fontWeight: "700",
              }}
            >
              {filteredMembers.length}{" "}
              Results
            </span>
          </div>

          {/* LOADING */}

          {loading ? (
            <div
              style={{
                padding: "55px 20px",
                textAlign: "center",
                color:
                  "var(--text-muted)",
              }}
            >
              <div
                style={{
                  fontSize: "28px",
                  marginBottom: "10px",
                }}
              >
                ...
              </div>

              Loading members...
            </div>
          ) : filteredMembers.length ===
            0 ? (
            <div
              style={{
                padding: "55px 20px",
                textAlign: "center",
                color:
                  "var(--text-muted)",
              }}
            >
              <div
                style={{
                  fontSize: "38px",
                  marginBottom: "12px",
                }}
              >
                M
              </div>

              <h3
                style={{
                  margin:
                    "0 0 7px",
                  color:
                    "var(--text-dark)",
                }}
              >
                {hasFilters
                  ? "No Members Found"
                  : "No Members Yet"}
              </h3>

              <p
                style={{
                  margin: 0,
                }}
              >
                {hasFilters
                  ? "Try changing your search or filters."
                  : "Add your first library member to get started."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={
                    clearFilters
                  }
                  style={{
                    marginTop: "16px",
                    padding:
                      "9px 15px",
                    background:
                      "var(--ocean)",
                    color: "white",
                    border: "none",
                    borderRadius: "7px",
                    fontWeight: "600",
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Contact</th>
                    <th>Department</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMembers.map(
                    (member) => {
                      const isActive =
                        (member.status ||
                          "Active") ===
                        "Active";

                      return (
                        <tr
                          key={
                            member.id
                          }
                        >
                          {/* MEMBER */}

                          <td>
                            <strong
                              style={{
                                color:
                                  "var(--text-dark)",
                                fontSize:
                                  "13px",
                              }}
                            >
                              {member.name ||
                                "Unnamed Member"}
                            </strong>

                            <small
                              style={{
                                display:
                                  "block",
                                marginTop:
                                  "4px",
                                color:
                                  "var(--text-muted)",
                                fontSize:
                                  "11px",
                              }}
                            >
                              ID:{" "}
                              {member.memberId ||
                                "-"}
                            </small>
                          </td>

                          {/* CONTACT */}

                          <td>
                            <div>
                              {member.email ||
                                "-"}
                            </div>

                            {member.phone && (
                              <small
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                  color:
                                    "var(--text-muted)",
                                }}
                              >
                                {
                                  member.phone
                                }
                              </small>
                            )}
                          </td>

                          {/* DEPARTMENT */}

                          <td>
                            {member.department ||
                              "-"}
                          </td>

                          {/* TYPE */}

                          <td>
                            <span
                              style={
                                getTypeStyle(
                                  member.membershipType
                                )
                              }
                            >
                              {member.membershipType ||
                                "Student"}
                            </span>
                          </td>

                          {/* STATUS */}

                          <td>
                            <span
                              style={
                                getStatusStyle(
                                  member.status
                                )
                              }
                            >
                              <span
                                style={{
                                  width:
                                    "6px",
                                  height:
                                    "6px",
                                  borderRadius:
                                    "50%",
                                  background:
                                    "currentColor",
                                }}
                              />

                              {isActive
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>

                          {/* ACTIONS */}

                          <td>
                            <div
                              style={{
                                display:
                                  "flex",
                                gap: "7px",
                                flexWrap:
                                  "wrap",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleEdit(
                                    member
                                  )
                                }
                                style={
                                  editButtonStyle
                                }
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(
                                    member
                                  )
                                }
                                disabled={
                                  deletingId ===
                                  member.id
                                }
                                style={{
                                  ...deleteButtonStyle,
                                  opacity:
                                    deletingId ===
                                    member.id
                                      ? 0.6
                                      : 1,
                                  cursor:
                                    deletingId ===
                                    member.id
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              >
                                {deletingId ===
                                member.id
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
  marginBottom: "7px",
  color: "var(--text-dark)",
  fontSize: "12px",
  fontWeight: "700",
};

const inputStyle = {
  display: "block",
  width: "100%",
  minHeight: "44px",
  padding: "10px 12px",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "13px",
  background: "white",
  color: "var(--text)",
};

const helpTextStyle = {
  display: "block",
  marginTop: "5px",
  color: "var(--text-muted)",
  fontSize: "10px",
};

const editButtonStyle = {
  padding: "7px 11px",
  background: "var(--info-light)",
  color: "var(--info)",
  border: "1px solid #cce3f3",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "11px",
  fontWeight: "700",
};

const deleteButtonStyle = {
  padding: "7px 11px",
  background: "var(--danger-light)",
  color: "var(--danger)",
  border: "1px solid #f1cccc",
  borderRadius: "6px",
  fontSize: "11px",
  fontWeight: "700",
};

const getStatusStyle = (status) => {
  const isActive =
    (status || "Active") === "Active";

  return {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 9px",
    borderRadius: "20px",
    background: isActive
      ? "var(--success-light)"
      : "var(--danger-light)",
    color: isActive
      ? "var(--success)"
      : "var(--danger)",
    fontSize: "10px",
    fontWeight: "700",
  };
};

const getTypeStyle = (type) => {
  if (type === "Teacher") {
    return {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: "20px",
      background: "var(--warning-light)",
      color: "var(--warning)",
      fontSize: "10px",
      fontWeight: "700",
    };
  }

  if (type === "Staff") {
    return {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: "20px",
      background: "var(--teal-light)",
      color: "var(--ocean)",
      fontSize: "10px",
      fontWeight: "700",
    };
  }

  return {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "20px",
    background: "var(--info-light)",
    color: "var(--info)",
    fontSize: "10px",
    fontWeight: "700",
  };
};

export default Members;
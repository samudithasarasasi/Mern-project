<<<<<<< HEAD

import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/students";

function App() {
  const [students, setStudents] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    course: ""
  });

  const [editingId, setEditingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");

  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 5;

  // GET ALL STUDENTS
  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      const data = await response.json();

      console.log("Response Status:", response.status);
      console.log("API Data:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to load students");
      }

      const studentList = Array.isArray(data)
        ? data
        : data.students || data.data || [];

      if (!Array.isArray(studentList)) {
        throw new Error("Invalid student data format");
      }

      setStudents(studentList);

    } catch (error) {
      console.error("Fetch Error:", error);

      alert("Students load කරන්න බැහැ: " + error.message);

    } finally {
      setLoading(false);
    }
  };

  // LOAD STUDENTS
  useEffect(() => {
    fetchStudents();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // CLEAR FORM
  const clearForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      course: ""
    });

    setEditingId(null);
  };

  // ADD / UPDATE STUDENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      alert(
        editingId
          ? "Student Updated Successfully!"
          : "Student Added Successfully!"
      );

      clearForm();
      setCurrentPage(1);

      await fetchStudents();

    } catch (error) {
      console.error("Submit Error:", error);
      alert(error.message || "Backend Connection Failed!");
    }
  };

  // EDIT STUDENT
  const handleEdit = (student) => {
    setFormData({
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      course: student.course || ""
    });

    setEditingId(student._id);
    setSelectedStudent(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // VIEW STUDENT
  const handleView = (student) => {
    setSelectedStudent(student);
  };

  // CLOSE DETAILS
  const closeDetails = () => {
    setSelectedStudent(null);
  };

  // DELETE STUDENT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Student Deleted Successfully!");

      await fetchStudents();

    } catch (error) {
      console.error("Delete Error:", error);
      alert(error.message || "Delete Failed!");
    }
  };

  // SEARCH + COURSE FILTER
  const filteredStudents = students.filter((student) => {
    const name = String(student.name || "").toLowerCase();
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch = name.includes(search);

    const matchesCourse =
      selectedCourse === "All" ||
      student.course === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  // UNIQUE COURSES
  const courses = [
    ...new Set(
      students
        .map((student) => student.course)
        .filter(Boolean)
    )
  ];

  // PAGINATION
  const totalPages = Math.ceil(
    filteredStudents.length / studentsPerPage
  );

  const startIndex = (currentPage - 1) * studentsPerPage;

  const currentStudents = filteredStudents.slice(
    startIndex,
    startIndex + studentsPerPage
  );

  // PREVIOUS PAGE
  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  // NEXT PAGE
  const handleNext = () => {
    setCurrentPage((prev) =>
      Math.min(prev + 1, totalPages)
    );
  };

  // MAIN UI
  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2>🎓 StudentMS</h2>

        <nav>
          <a className="active">📊 Dashboard</a>
          <a>👨‍🎓 Students</a>
          <a>➕ Add Student</a>
          <a>⚙️ Settings</a>
        </nav>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header>
          <div>
            <h1>Student Dashboard</h1>
            <p>Manage your students easily</p>
          </div>

          <button>Admin</button>
        </header>

        {/* DASHBOARD CARDS */}
        <section className="cards">

          <div className="card">
            <h3>Total Students</h3>
            <h1>{students.length}</h1>
            <p>Registered students</p>
          </div>

          <div className="card">
            <h3>Total Courses</h3>
            <h1>{courses.length}</h1>
            <p>Available courses</p>
          </div>

        </section>

        {/* ADD / EDIT FORM */}
        <section className="form-section">

          <h2>
            {editingId ? "Edit Student" : "Add New Student"}
          </h2>

          <form onSubmit={handleSubmit}>

            <label>Full Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter student name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Phone Number</label>

            <input
              type="text"
              name="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />

            <label>Course</label>

            <select
              name="course"
              value={formData.course}
              onChange={handleChange}
              required
            >
              <option value="">Select Course</option>
              <option>Information Technology</option>
              <option>Software Engineering</option>
              <option>Computer Science</option>
              <option>Business Management</option>
            </select>

            <button type="submit">
              {editingId ? "Update Student" : "Add Student"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={clearForm}
              >
                Cancel
              </button>
            )}

          </form>

        </section>

        {/* STUDENT TABLE */}
        <section className="student-section">

          <h2>👨‍🎓 All Students</h2>

          {/* SEARCH */}
          <input
            type="text"
            placeholder="🔍 Search students by name..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />

          {/* COURSE FILTER */}
          <select
            className="course-filter"
            value={selectedCourse}
            onChange={(e) => {
              setSelectedCourse(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Courses</option>

            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}

          </select>

          {/* RESULT COUNT */}
          <p className="result-count">
            Showing {filteredStudents.length === 0 ? 0 : startIndex + 1}
            {" - "}
            {Math.min(
              startIndex + studentsPerPage,
              filteredStudents.length
            )}
            {" of "}
            {filteredStudents.length} students
          </p>

          {/* TABLE */}
          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Course</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td colSpan="5">Loading students...</td>
                  </tr>

                ) : currentStudents.length > 0 ? (

                  currentStudents.map((student) => (

                    <tr key={student._id}>

                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{student.course}</td>

                      <td className="action-buttons">

                        <button
                          className="view-btn"
                          onClick={() => handleView(student)}
                        >
                          View
                        </button>

                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student._id)}
                        >
                          Delete
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="5">
                      {students.length === 0
                        ? "No Students Available"
                        : "No Students Found"}
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

          {/* PAGINATION */}
          {!loading && filteredStudents.length > 0 && (

            <div className="pagination">

              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
              >
                Next
              </button>

            </div>

          )}

        </section>

      </main>

      {/* STUDENT DETAILS MODAL */}
      {selectedStudent && (

        <div
          className="modal-overlay"
          onClick={closeDetails}
        >

          <div
            className="details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <h2>Student Details</h2>

              <button
                className="close-btn"
                onClick={closeDetails}
              >
                ×
              </button>

            </div>

            <div className="student-avatar">
              👨‍🎓
            </div>

            <h3 className="student-detail-name">
              {selectedStudent.name}
            </h3>

            <p className="student-detail-course">
              {selectedStudent.course}
            </p>

            <div className="details-list">

              <div className="detail-item">
                <span>📧 Email Address</span>
                <strong>{selectedStudent.email}</strong>
              </div>

              <div className="detail-item">
                <span>📱 Phone Number</span>
                <strong>{selectedStudent.phone}</strong>
              </div>

              <div className="detail-item">
                <span>📚 Course</span>
                <strong>{selectedStudent.course}</strong>
              </div>

              <div className="detail-item">
                <span>🆔 Student ID</span>
                <strong>{selectedStudent._id}</strong>
              </div>

              <div className="detail-item">
                <span>📅 Registered Date</span>
                <strong>
                  {selectedStudent.createdAt
                    ? new Date(
                        selectedStudent.createdAt
                      ).toLocaleDateString()
                    : "Not Available"}
                </strong>
              </div>

            </div>

            <div className="modal-actions">

              <button
                className="edit-btn"
                onClick={() => handleEdit(selectedStudent)}
              >
                Edit Student
              </button>

              <button
                className="close-modal-btn"
                onClick={closeDetails}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;
=======
import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
>>>>>>> a072db3bc20240b778033cf14ccc42ec44deedd8

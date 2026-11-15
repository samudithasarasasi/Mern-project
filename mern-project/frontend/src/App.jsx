
import { useState, useEffect } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import "./App.css";

const API_URL = "http://localhost:5000/api/students";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4"
];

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

  const [activePage, setActivePage] = useState("Dashboard");

  // GET ALL STUDENTS
  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load students");
      }

      const studentList = Array.isArray(data)
        ? data
        : data.students || data.data || [];

      if (!Array.isArray(studentList)) {
        throw new Error("Invalid student data");
      }

      setStudents(studentList);

    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Students load කරන්න බැහැ: " + error.message);

    } finally {
      setLoading(false);
    }
  };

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
      setActivePage("Students");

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
    setActivePage("Add Student");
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

  // SEARCH AND FILTER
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
      students.map((student) => student.course).filter(Boolean)
    )
  ];

  // CHART DATA
  const courseChartData = courses.map((course) => ({
    course: course,
    students: students.filter(
      (student) => student.course === course
    ).length
  }));

  const pieChartData = courseChartData.filter(
    (item) => item.students > 0
  );

  // PAGINATION
  const totalPages = Math.ceil(
    filteredStudents.length / studentsPerPage
  );

  const startIndex = (currentPage - 1) * studentsPerPage;

  const currentStudents = filteredStudents.slice(
    startIndex,
    startIndex + studentsPerPage
  );

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) =>
      Math.min(prev + 1, totalPages)
    );
  };

  // NAVIGATION
  const navigateTo = (page) => {
    setActivePage(page);

    if (page === "Add Student") {
      clearForm();
    }

    if (page !== "Add Student") {
      setEditingId(null);
    }

    setCurrentPage(1);
  };

  // MAIN UI
  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2>StudentMS</h2>

        <nav>

          <button
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => navigateTo("Dashboard")}
          >
            Dashboard
          </button>

          <button
            className={activePage === "Students" ? "active" : ""}
            onClick={() => navigateTo("Students")}
          >
            Students
          </button>

          <button
            className={activePage === "Add Student" ? "active" : ""}
            onClick={() => navigateTo("Add Student")}
          >
            Add Student
          </button>

          <button
            className={activePage === "Settings" ? "active" : ""}
            onClick={() => navigateTo("Settings")}
          >
            Settings
          </button>

        </nav>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header>

          <div>
            <h1>{activePage}</h1>
            <p>Student Management System</p>
          </div>

          <button>Admin</button>

        </header>

        {/* DASHBOARD PAGE */}
        {activePage === "Dashboard" && (

          <>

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

              <div className="card">
                <h3>Current Page</h3>
                <h1>{currentPage}</h1>
                <p>Student records page</p>
              </div>

            </section>

            {/* CHARTS SECTION */}
            <section className="charts-grid">

              {/* BAR CHART */}
              <div className="chart-card">

                <h2>Students by Course</h2>

                <p>Number of students in each course</p>

                {courseChartData.length > 0 ? (

                  <div className="chart-container">

                    <ResponsiveContainer width="100%" height="100%">

                      <BarChart
                        data={courseChartData}
                        margin={{
                          top: 20,
                          right: 20,
                          left: 0,
                          bottom: 60
                        }}
                      >

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                          dataKey="course"
                          angle={-25}
                          textAnchor="end"
                          interval={0}
                          height={80}
                          tick={{ fontSize: 11 }}
                        />

                        <YAxis allowDecimals={false} />

                        <Tooltip />

                        <Bar
                          dataKey="students"
                          fill="#3b82f6"
                          name="Students"
                          radius={[6, 6, 0, 0]}
                        />

                      </BarChart>

                    </ResponsiveContainer>

                  </div>

                ) : (

                  <p className="no-chart-data">
                    No student data available.
                  </p>

                )}

              </div>

              {/* PIE CHART */}
              <div className="chart-card">

                <h2>Course Distribution</h2>

                <p>Student distribution by course</p>

                {pieChartData.length > 0 ? (

                  <div className="chart-container">

                    <ResponsiveContainer width="100%" height="100%">

                      <PieChart>

                        <Pie
                          data={pieChartData}
                          dataKey="students"
                          nameKey="course"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >

                          {pieChartData.map((entry, index) => (

                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />

                          ))}

                        </Pie>

                        <Tooltip />

                        <Legend />

                      </PieChart>

                    </ResponsiveContainer>

                  </div>

                ) : (

                  <p className="no-chart-data">
                    No student data available.
                  </p>

                )}

              </div>

            </section>

            {/* WELCOME SECTION */}
            <section className="student-section">

              <h2>Welcome to StudentMS</h2>

              <p>
                Manage your students, courses and student records
                easily using this dashboard.
              </p>

              <br />

              <button
                onClick={() => navigateTo("Students")}
              >
                View All Students
              </button>

              <button
                onClick={() => navigateTo("Add Student")}
              >
                Add New Student
              </button>

            </section>

          </>

        )}

        {/* STUDENTS PAGE */}
        {activePage === "Students" && (

          <section className="student-section">

            <h2>All Students</h2>

            <button
              onClick={() => navigateTo("Add Student")}
            >
              Add New Student
            </button>

            <br />
            <br />

            {/* SEARCH */}
            <input
              type="text"
              placeholder="Search students by name..."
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

              Showing{" "}
              {filteredStudents.length === 0 ? 0 : startIndex + 1}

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
                        No Students Found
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

        )}

        {/* ADD STUDENT PAGE */}
        {activePage === "Add Student" && (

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

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  clearForm();
                  navigateTo("Students");
                }}
              >
                Cancel
              </button>

            </form>

          </section>

        )}

        {/* SETTINGS PAGE */}
        {activePage === "Settings" && (

          <section className="student-section">

            <h2>Settings</h2>

            <p>Student Management System Settings</p>

            <br />

            <div className="card">
              <h3>Application</h3>
              <p>StudentMS</p>
            </div>

            <br />

            <div className="card">
              <h3>Backend API</h3>
              <p>{API_URL}</p>
            </div>

            <br />

            <div className="card">
              <h3>Database</h3>
              <p>MongoDB</p>
            </div>

            <br />

            <div className="card">
              <h3>Frontend</h3>
              <p>React + Vite</p>
            </div>

          </section>

        )}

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
              {selectedStudent.name
                ? selectedStudent.name.charAt(0).toUpperCase()
                : "S"}
            </div>

            <h3 className="student-detail-name">
              {selectedStudent.name}
            </h3>

            <p className="student-detail-course">
              {selectedStudent.course}
            </p>

            <div className="details-list">

              <div className="detail-item">
                <span>Email Address</span>
                <strong>{selectedStudent.email}</strong>
              </div>

              <div className="detail-item">
                <span>Phone Number</span>
                <strong>{selectedStudent.phone}</strong>
              </div>

              <div className="detail-item">
                <span>Course</span>
                <strong>{selectedStudent.course}</strong>
              </div>

              <div className="detail-item">
                <span>Student ID</span>
                <strong>{selectedStudent._id}</strong>
              </div>

              <div className="detail-item">
                <span>Registered Date</span>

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

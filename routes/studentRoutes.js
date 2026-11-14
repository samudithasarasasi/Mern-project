const express = require("express");

const router = express.Router();

const {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} = require("../controllers/studentController");

// CREATE STUDENT
router.post("/", createStudent);

// GET ALL STUDENTS
router.get("/", getAllStudents);

// GET SINGLE STUDENT
router.get("/:id", getStudentById);

// UPDATE STUDENT
router.put("/:id", updateStudent);

// DELETE STUDENT
router.delete("/:id", deleteStudent);

module.exports = router;
const Student = require("../models/Student");

// TEMPORARY MODEL TEST
console.log("Student Model:", Student);
console.log("Student Type:", typeof Student);
console.log("Student Find:", typeof Student.find);
console.log("Student Create:", typeof Student.create);


// CREATE STUDENT
const createStudent = async (req, res) => {
    try {
        const { name, email, phone, course } = req.body;

        const student = await Student.create({
            name,
            email,
            phone,
            course
        });

        res.status(201).json({
            message: "Student Created Successfully!",
            student
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// GET ALL STUDENTS
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find();

        res.status(200).json({
            students
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET SINGLE STUDENT
const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student Not Found!"
            });
        }

        res.status(200).json({
            student
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// UPDATE STUDENT
const updateStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student Not Found!"
            });
        }

        res.status(200).json({
            message: "Student Updated Successfully!",
            student
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// DELETE STUDENT
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student Not Found!"
            });
        }

        res.status(200).json({
            message: "Student Deleted Successfully!"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// EXPORT FUNCTIONS
module.exports = {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
};
const mongoose = require("mongoose");

// Student Schema
const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phone: {
        type: String,
        required: true
    },

    course: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

// Create Student Model
const Student = mongoose.model("Student", studentSchema);

// Test Model
console.log("Student Model Created:", typeof Student);
console.log("Student Find Function:", typeof Student.find);
console.log("Student Create Function:", typeof Student.create);

// Export Model
module.exports = Student;
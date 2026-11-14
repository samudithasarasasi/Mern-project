const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const studentRoutes = require("./routes/studentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Main Route
app.get("/", (req, res) => {
    res.send("Student Management API Running!");
});

// Student Routes
app.use("/api/students", studentRoutes);

// Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
    try {
        console.log("Starting database connection...");

        await connectDB();

        console.log("Database connection function completed.");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server Startup Error:", error.message);
        process.exit(1);
    }
};

startServer();
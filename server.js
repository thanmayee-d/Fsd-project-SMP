const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Import routes
const studentRoutes = require("./routes/studentRoutes");
const mentorRoutes = require("./routes/mentorRoutes");

// Use routes
app.use("/api/students", studentRoutes);
app.use("/api/mentor", mentorRoutes);

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/studentmentorportal")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Connection Error:", err));

// Test route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

app.listen(5000, () => console.log("Server running on port 5000"));
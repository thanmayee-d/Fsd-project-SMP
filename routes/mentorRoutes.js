const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Mentor = require("../models/mentor");
const Student = require("../models/students");

// GET all mentors
router.get("/", async (req, res) => {
  try {
    const mentors = await Mentor.find().select("name email expertise"); // exclude studentsAssigned
    res.json(mentors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single mentor
router.get("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid mentor ID format" });
  }
  try {
    const mentor = await Mentor.findById(req.params.id).select("name email expertise");
    if (!mentor) return res.status(404).json({ message: "Mentor not found" });
    res.json(mentor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create new mentor
router.post("/", async (req, res) => {
  try {
    if (!req.body.name || !req.body.email) return res.status(400).json({ message: "Name and email required" });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(req.body.email)) return res.status(400).json({ message: "Invalid email format" });

    const existingMentor = await Mentor.findOne({ email: req.body.email });
    if (existingMentor) return res.status(400).json({ message: "Email already exists" });

    const mentor = new Mentor({
      name: req.body.name,
      email: req.body.email,
      expertise: req.body.expertise || [],
      studentsAssigned: [],
    });

    const newMentor = await mentor.save();
    res.status(201).json(newMentor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update mentor
router.put("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid mentor ID format" });
  try {
    const updatedMentor = await Mentor.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .select("name email expertise");
    if (!updatedMentor) return res.status(404).json({ message: "Mentor not found" });
    res.json(updatedMentor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE mentor
router.delete("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid mentor ID format" });
  try {
    const deletedMentor = await Mentor.findByIdAndDelete(req.params.id);
    if (!deletedMentor) return res.status(404).json({ message: "Mentor not found" });
    res.json({ message: "Mentor deleted successfully", deletedMentor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
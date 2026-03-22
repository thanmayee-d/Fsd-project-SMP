const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Student = require("../models/students");
const Mentor = require("../models/mentor");

// GET all students
router.get("/", async (req, res) => {
  try {
    const students = await Student.find()
      .populate("mentorAssigned", "name email expertise"); // only needed mentor fields
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single student by ID
router.get("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID format" });
  }
  try {
    const student = await Student.findById(req.params.id)
      .populate("mentorAssigned", "name email expertise");
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create new student
router.post("/", async (req, res) => {
  try {
    if (!req.body.name || !req.body.email) {
      return res.status(400).json({ message: "Name and email are required" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(req.body.email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    const existingStudent = await Student.findOne({ email: req.body.email });
    if (existingStudent) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const student = new Student({
      name: req.body.name,
      email: req.body.email,
      enrolledCourses: req.body.enrolledCourses || [],
      mentorAssigned: req.body.mentorAssigned || null,
    });

    const newStudent = await student.save();
    res.status(201).json(newStudent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update student
router.put("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID format" });
  }
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate("mentorAssigned", "name email expertise");

    if (!updatedStudent) return res.status(404).json({ message: "Student not found" });
    res.json(updatedStudent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE student
router.delete("/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID format" });
  }
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted successfully", deletedStudent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST assign/reassign/unassign mentor
router.post("/:id/assign-mentor", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID format" });
  }
  try {
    const { mentorId } = req.body;
    if (!mentorId) return res.status(400).json({ message: "mentorId is required" });

    const student = await Student.findById(req.params.id);
    const mentor = await Mentor.findById(mentorId);
    if (!student || !mentor) return res.status(404).json({ message: "Student or Mentor not found" });

    // Prevent double assignment
    if (student.mentorAssigned?.toString() === mentor._id.toString()) {
      return res.status(400).json({ message: "Student is already assigned to this mentor" });
    }

    // Remove from old mentor if assigned
    if (student.mentorAssigned) {
      const oldMentor = await Mentor.findById(student.mentorAssigned);
      if (oldMentor) {
        oldMentor.studentsAssigned = oldMentor.studentsAssigned.filter(
          sid => sid.toString() !== student._id.toString()
        );
        await oldMentor.save();
      }
    }

    // Assign new mentor
    student.mentorAssigned = mentor._id;
    await student.save();

    if (!mentor.studentsAssigned.includes(student._id)) {
      mentor.studentsAssigned.push(student._id);
      await mentor.save();
    }

    const updatedStudent = await Student.findById(student._id)
      .populate("mentorAssigned", "name email expertise");

    res.json({ message: "Mentor assignment updated successfully", student: updatedStudent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
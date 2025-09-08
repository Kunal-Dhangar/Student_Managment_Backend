const cors = require('cors');
const {dbConnect} = require('./utils/dbConnect');
require('dotenv').config();
const express = require('express');
const cookieParser = require("cookie-parser");
//const bodyParser = require("body-parser");
const cloudinary = require("./utils/cloudinary");
const Student = require("./models/Student");
const Course = require("./models/Course");
const multer = require("multer");
const app = express();
const upload = multer({ dest: "uploads/" });
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
// app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


// dbconnect to MongoDB
dbConnect();

// ====== Course Routes ======

app.get("/",(req,res)=>{
    res.send("API is running....")
})

// Get all courses
app.get("/api/courses", async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new course
app.post("/api/courses", async (req, res) => {
    console.log("hitted")
  try {
    const { name, instructor, duration } = req.body;

    // check if course with same name + instructor exists
    const existingCourse = await Course.findOne({ name, instructor });

    if (existingCourse) {
      return res.status(400).json({ error: "Course with same instructor already present" });
    }

    const course = new Course({ name, instructor, duration });
    await course.save();

    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update course
app.put("/api/courses/:id", async (req, res) => {
  try {
    const { name, instructor } = req.body;

    // 🔹 check if course exists
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    // 🔹 check if another course with same name + instructor exists
    if (name && instructor) {
      const duplicate = await Course.findOne({ name, instructor, _id: { $ne: req.params.id } });
      if (duplicate) {
        return res.status(400).json({ error: "Course with same instructor already exists" });
      }
    }

    // 🔹 update course
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete course
app.delete("/api/courses/:id", async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ====== Student Routes ======

// Get all students
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find().populate("course");
    res.json(students);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new student (with Cloudinary upload)
app.post("/api/students", upload.single("profileImage"), async (req, res) => {
  try {
    // console.log("File received:", req.file); // 🔹 debug
    // console.log("Body received:", req.body); // 🔹 debug

    const { email, firstname , lastname , middlename, course } = req.body;

    // check if student with same email exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ error: "Student with this email already exists" });
    }

    let imageUrl = "";
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: "students" });
      imageUrl = result.secure_url;
    }

    const student = new Student({
      firstname,
      middlename,
      lastname,
      email,
      course,
      profileImage: imageUrl,
    });

    await student.save();
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Update student
const mongoose = require("mongoose");

app.put("/api/students/:id", upload.single("profileImage"), async (req, res) => {
  try {
    const { email } = req.body;

    // 🔹 find student
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    // 🔹 check only if email is changing
    if (email && email !== student.email) {
      const existing = await Student.findOne({
        email,
        _id: { $ne: new mongoose.Types.ObjectId(req.params.id) }  // ✅ fixed
      });
      if (existing) {
        return res.status(400).json({ error: "Email already in use by another student" });
      }
    }

    let updateData = { ...req.body };

    // 🔹 upload new profile image if provided
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "students",
      });
      updateData.profileImage = result.secure_url;
    }

    const updated = await Student.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



app.get("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate("course");

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Delete student
app.delete("/api/students/:id", async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ====== DB Connection ======

const  mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    
    firstname: { type: String, required: true },
    middlename: { type: String, required: true },
    lastname: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    course: { type: String, required: true },
    profileImage: { type: String }, // Cloudinary URL
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
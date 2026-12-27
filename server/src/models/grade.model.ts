import mongoose from "mongoose";

const gradeSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    credits: { type: Number, required: true, min: 1, max: 6 },
    obtainedMarks: { type: Number, required: true, min: 0 },
    totalMarks: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export const Grade = mongoose.model("Grade", gradeSchema);
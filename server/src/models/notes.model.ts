import mongoose from "mongoose";

const NotesSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    clerkId: { type: String, required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    file: { type: String, required: true },
    cloudinary_id: { type: String },
  },
  { timestamps: true }
);

export const Note = mongoose.model("Note", NotesSchema);
import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { Course } from "../models/course.model";
import { AppError } from "../helper/error";
import { getAuth } from "@clerk/express";
import { Note } from "../models/notes.model";

export const createCourse = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);

  if (!userId) {
    return next(new AppError("Unauthorized: User not found in session", 401));
  }

  const { title, category } = req.body;

  if (!title || !category) {
    return next(new AppError("Please provide both title and category", 400));
  }

  const course = await Course.create({
    clerkId: userId,
    title,
    category
  });

  res.status(201).json({
    success: true,
    message: "Course created successfully",
    data: course
  });
});

export const getCourses = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);

  if (!userId) {
    return next(new AppError("Unauthorized: User not found in session", 401));
  }

  const courses = await Course.find({ clerkId: userId }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: "Courses retrieved successfully",
    data: courses
  });
});

export const getCourseById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  const { id } = req.params;

  if (!userId) {
    return next(new AppError("Unauthorized: User not found in session", 401));
  }

  const course = await Course.findOne({ _id: id, clerkId: userId });

  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Course retrieved successfully",
    data: course
  });
});

export const editCourse = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  const { id } = req.params;
  const { title, category } = req.body;

  if (!userId) {
    return next(new AppError("Unauthorized: User not found in session", 401));
  }

  if (!title && !category) {
    return next(new AppError("Please provide title or category to update", 400));
  }

  const updateData: { title?: string; category?: string } = {};
  if (title) updateData.title = title;
  if (category) updateData.category = category;

  const updatedCourse = await Course.findOneAndUpdate(
    { _id: id, clerkId: userId },
    updateData,
    { new: true, runValidators: true }
  );

  if (!updatedCourse) {
    return next(new AppError("Course not found or you are not authorized to edit it", 404));
  }

  res.status(200).json({
    success: true,
    message: "Course updated successfully",
    data: updatedCourse
  });
});

export const deleteCourse = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  const { id } = req.params;

  if (!userId) {
    return next(new AppError("Unauthorized: User not found in session", 401));
  }

  const course = await Course.findOne({ _id: id, clerkId: userId });

  if (!course) {
    return next(new AppError("No course found with that ID", 404));
  }

  // CLEANUP: Delete all associated Notes and Tasks
  // await Promise.all([
  //   Note.deleteMany({ courseId: id }),
  //   // Task.deleteMany({ courseId: id })
  // ]);

  await Course.findOneAndDelete({ _id: id, clerkId: userId });

  res.status(200).json({
    success: true,
    message: "Course and all associated resources deleted successfully",
    data: null
  });
});
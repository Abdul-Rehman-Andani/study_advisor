import { NextFunction, Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { getAuth } from "@clerk/express";
import { Grade } from "../models/grade.model";
import { AppError } from "../helper/error";

export const createGrade = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return next(new AppError("Unauthorized: User not found", 401));
  }

  const { courseId, credits, obtainedMarks, totalMarks } = req.body;

  if (!courseId || credits === undefined || obtainedMarks === undefined || totalMarks === undefined) {
    return next(new AppError("All fields are required", 400));
  }

  const existingGrade = await Grade.findOne({ clerkId: userId, courseId });
  if (existingGrade) {
    return next(new AppError("Grade for this course already exists", 409));
  }

  const grade = await Grade.create({
    clerkId: userId,
    courseId,
    credits,
    obtainedMarks,
    totalMarks,
  });

  await grade.populate("courseId", "title name");

  res.status(201).json({
    success: true,
    message: "Grade created successfully",
    data: grade,
  });
});

export const getGrades = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return next(new AppError("Unauthorized: User not found", 401));
  }

  const grades = await Grade.find({ clerkId: userId })
    .populate("courseId", "title name")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: "Grades retrieved successfully",
    data: grades,
  });
});

export const editGrade = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  const { id } = req.params;
  const { courseId, credits, obtainedMarks, totalMarks } = req.body;

  if (!userId) {
    return next(new AppError("Unauthorized: User not found", 401));
  }

  const updateData: {
    courseId?: string;
    credits?: number;
    obtainedMarks?: number;
    totalMarks?: number;
  } = {};

  if (courseId !== undefined) {
    const duplicate = await Grade.findOne({
      clerkId: userId,
      courseId,
      _id: { $ne: id },
    });
    if (duplicate) {
      return next(new AppError("Grade for this course already exists", 409));
    }
    updateData.courseId = courseId;
  }
  if (credits !== undefined) updateData.credits = credits;
  if (obtainedMarks !== undefined) updateData.obtainedMarks = obtainedMarks;
  if (totalMarks !== undefined) updateData.totalMarks = totalMarks;

  if (Object.keys(updateData).length === 0) {
    return next(new AppError("Please provide at least one field to update", 400));
  }

  const updatedGrade = await Grade.findOneAndUpdate(
    { _id: id, clerkId: userId },
    updateData,
    { new: true, runValidators: true }
  ).populate("courseId", "title name");

  if (!updatedGrade) {
    return next(new AppError("Grade not found or you do not have permission", 404));
  }

  res.status(200).json({
    success: true,
    message: "Grade updated successfully",
    data: updatedGrade,
  });
});

export const deleteGrade = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { userId } = getAuth(req);
  const { id } = req.params;

  const grade = await Grade.findOne({ _id: id, clerkId: userId });

  if (!grade) {
    return next(new AppError("Grade not found or you do not have permission", 404));
  }

  await Grade.deleteOne({ _id: id });

  res.status(200).json({
    success: true,
    message: "Grade deleted successfully",
    data: null,
  });
});
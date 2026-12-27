import { Router } from "express";
import { requireAuth } from "@clerk/express";
import {
  createGrade,
  getGrades,
  editGrade,
  deleteGrade,
} from "../controllers/grade.controller";

const router = Router();

router
  .post("/", requireAuth(), createGrade)
  .get("/", requireAuth(), getGrades)
  .patch("/:id", requireAuth(), editGrade)
  .delete("/:id", requireAuth(), deleteGrade);

export default router;
import { Router } from "express";
import { requireAuth } from "@clerk/express";
import {
  createTask,
  deleteTask,
  editTask,
  getTasks,
} from "../controllers/task.controller";

const router = Router();

router
  .post("/", requireAuth(), createTask)
  .get("/", requireAuth(), getTasks)
  .patch("/:id", requireAuth(), editTask)
  .delete("/:id", requireAuth(), deleteTask);

export default router;
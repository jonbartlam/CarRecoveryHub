import express from "express";
import {
  createRecovery,
  getUnassignedRecoveries,
  getRecoveryById,
} from "../controllers/recoveryController.js";

const router = express.Router();

// POST /api/recoveries - Create a new recovery
router.post("/", createRecovery);

// GET /api/recoveries - Get all recoveries
router.get("/unassigned", getUnassignedRecoveries);

// GET /api/recoveries/:id - Get a specific recovery by ID
router.get("/:id", getRecoveryById);

export default router;

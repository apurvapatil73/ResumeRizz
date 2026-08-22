import express from "express";
import multer from "multer";
import {
  analyzeResume,
  getUserAnalyses,
  deleteAnalysis,
  saveAnalysis,
} from "../controllers/analyzerController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => callback(null, file.mimetype === "application/pdf"),
});

router.get("/history", protect, getUserAnalyses);
router.delete("/:id", protect, deleteAnalysis);
router.post("/save", protect, saveAnalysis);
router.post("/demo", upload.single("resumeFile"), analyzeResume);
router.post("/", protect, upload.single("resumeFile"), analyzeResume);

export default router;

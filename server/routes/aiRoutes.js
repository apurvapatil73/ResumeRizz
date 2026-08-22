import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { projectImprovement } from '../controllers/aiController.js';
const router=express.Router();router.post('/project-improvement',protect,projectImprovement);export default router;

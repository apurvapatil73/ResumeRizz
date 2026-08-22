import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createJob,createResume,listJobs,listResumes,removeJob,removeResume,updateResume } from '../controllers/libraryController.js';
const router=express.Router();router.use(protect);
router.route('/resumes').get(listResumes).post(createResume);router.route('/resumes/:id').put(updateResume).delete(removeResume);
router.route('/jobs').get(listJobs).post(createJob);router.route('/jobs/:id').delete(removeJob);
export default router;

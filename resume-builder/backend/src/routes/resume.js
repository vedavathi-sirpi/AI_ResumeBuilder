import express from 'express';
import * as resumeController from '../controllers/resumeController.js';
import { authenticate } from '../middleware/auth.js';
import { validateResumeData, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

router.use(authenticate);

router.post('/', validateResumeData, handleValidationErrors, resumeController.createResume);
router.get('/', resumeController.getResumes);
router.get('/:id', resumeController.getResumeById);
router.put('/:id', validateResumeData, handleValidationErrors, resumeController.updateResume);
router.delete('/:id', resumeController.deleteResume);
router.get('/:id/download', resumeController.downloadResume);
router.post('/:id/duplicate', resumeController.duplicateResume);

export default router;

import express from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/stats', dashboardController.getDashboardStats);
router.get('/resume-history', dashboardController.getResumeHistory);
router.get('/ats-reports', dashboardController.getAtsReports);
router.get('/analytics', dashboardController.getAnalytics);
router.get('/templates', dashboardController.getSavedTemplates);

export default router;

import express from 'express';
import * as atsController from '../controllers/atsController.js';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(authenticate);

router.post('/analyze', atsController.analyzeResume);
router.post('/upload-and-analyze', upload.single('resume'), atsController.uploadAndAnalyze);
router.get('/scores/:resumeId', atsController.getATSScores);
router.get('/score/:scoreId', atsController.getATSScore);
router.get('/report/:scoreId/download', atsController.downloadATSReport);
router.post('/compare/:resumeId', atsController.compareWithJobDescription);

export default router;

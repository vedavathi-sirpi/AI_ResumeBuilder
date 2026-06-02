import express from 'express';
import * as aiController from '../controllers/aiController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/generate-summary', aiController.generateSummary);
router.post('/generate-experience', aiController.generateExperience);
router.post('/generate-project', aiController.generateProject);
router.post('/suggest-skills', aiController.suggestSkills);
router.post('/enhance-bullet', aiController.enhanceBulletPoint);
router.post('/check-grammar', aiController.checkGrammar);
router.post('/quantify-achievements', aiController.quantifyAchievements);

export default router;

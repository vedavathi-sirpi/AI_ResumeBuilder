import express from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validateUserSignup, validateUserLogin, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

router.post('/signup', validateUserSignup, handleValidationErrors, authController.signup);
router.post('/login', validateUserLogin, handleValidationErrors, authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);

export default router;

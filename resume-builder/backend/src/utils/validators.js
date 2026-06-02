import { body, validationResult } from 'express-validator';

export const validateResumeData = [
  body('title').optional().trim().isString().isLength({ min: 1, max: 100 }),
  body('template').isIn(['modern', 'classic', 'minimal', 'creative', 'executive', 'technical']),
  body('content').isObject(),
];

export const validateUserSignup = [
  body('email').isEmail().normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain number')
    .matches(/[!@#$%^&*]/).withMessage('Password must contain special character'),
  body('firstName').trim().isString().isLength({ min: 1 }),
  body('lastName').trim().isString().isLength({ min: 1 }),
];

export const validateUserLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export default {
  validateResumeData,
  validateUserSignup,
  validateUserLogin,
  handleValidationErrors,
};

const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
    body('password')
      .isLength({ min: 8, max: 64 })
      .withMessage('Password must be between 8 and 64 characters.')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
      .withMessage('Password must contain uppercase, lowercase, and a number.')
  ],
  validateRequest,
  authController.register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required.')
  ],
  validateRequest,
  authController.login
);

router.post(
  '/refresh-token',
  [body('refreshToken').trim().notEmpty().withMessage('Refresh token is required.')],
  validateRequest,
  authController.refreshToken
);

router.post(
  '/logout',
  [body('refreshToken').trim().notEmpty().withMessage('Refresh token is required.')],
  validateRequest,
  authController.logout
);

router.get('/me', protect, authController.getMe);

module.exports = router;

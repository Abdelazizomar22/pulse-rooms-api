const express = require('express');
const { body, param, query } = require('express-validator');
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router({ mergeParams: true });

router.use(protect);

router.get(
  '/',
  [
    param('roomId').isInt({ min: 1 }).withMessage('A valid room id is required.').toInt(),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.').toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100.').toInt()
  ],
  validateRequest,
  messageController.getRoomMessages
);

router.post(
  '/',
  [
    param('roomId').isInt({ min: 1 }).withMessage('A valid room id is required.').toInt(),
    body('body').trim().isLength({ min: 1, max: 2000 }).withMessage('Message body must be between 1 and 2000 characters.')
  ],
  validateRequest,
  messageController.createMessage
);

module.exports = router;

const express = require('express');
const { body, param } = require('express-validator');
const roomController = require('../controllers/roomController');
const { protect, restrictTo } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

router.use(protect);

router.get('/', roomController.getRooms);
router.get(
  '/:roomId',
  [param('roomId').isInt({ min: 1 }).withMessage('A valid room id is required.').toInt()],
  validateRequest,
  roomController.getRoomById
);
router.post(
  '/',
  restrictTo('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters.'),
    body('isPrivate').optional().isBoolean().withMessage('isPrivate must be true or false.').toBoolean()
  ],
  validateRequest,
  roomController.createRoom
);
router.post(
  '/:roomId/join',
  [param('roomId').isInt({ min: 1 }).withMessage('A valid room id is required.').toInt()],
  validateRequest,
  roomController.joinRoom
);

module.exports = router;

import { Router } from 'express';
import { body, param } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  createFeedback,
  listFeedback,
  updateFeedbackStatus,
  deleteFeedback,
} from '../controllers/feedbackController.js';
import { FEEDBACK_TYPES } from '../models/Feedback.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

// Public form: limit to 5 submissions per 15 minutes per IP to stop spam.
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'You have sent a lot of feedback. Please try again in a few minutes.' },
});

const idParam = param('id').isMongoId().withMessage('Invalid id');

router.post(
  '/',
  submitLimiter,
  body('message')
    .isString()
    .withMessage('Please write your feedback')
    .trim()
    .isLength({ min: 5, max: 2000 })
    .withMessage('Feedback must be between 5 and 2000 characters'),
  body('type').optional().isIn(FEEDBACK_TYPES).withMessage('Invalid feedback type'),
  body('rating')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be 1 to 5 stars')
    .toInt(),
  body('name').optional().isString().trim().isLength({ max: 80 }).withMessage('Name is too long'),
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Please enter a valid email address')
    .isLength({ max: 120 }),
  body('page').optional().isString().trim().isLength({ max: 300 }),
  body('website').optional().isString(),
  validate,
  createFeedback
);

router.get('/', protect, adminOnly, listFeedback);

router.patch(
  '/:id',
  protect,
  adminOnly,
  idParam,
  body('status').isIn(['new', 'read']).withMessage('Status must be "new" or "read"'),
  validate,
  updateFeedbackStatus
);

router.delete('/:id', protect, adminOnly, idParam, validate, deleteFeedback);

export default router;

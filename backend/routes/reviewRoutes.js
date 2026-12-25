import { Router } from 'express';
import { body, param } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  listReviews,
  createReview,
  updateReviewStatus,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const idParam = param('id').isMongoId().withMessage('Invalid id');

// Public review posting: max 5 reviews per 15 minutes per IP.
const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'You have posted several reviews. Please try again in a few minutes.' },
});

// Mounted at /api/places/:id/reviews
export const placeReviewRouter = Router({ mergeParams: true });

placeReviewRouter.get('/', idParam, validate, optionalAuth, listReviews);

placeReviewRouter.post(
  '/',
  reviewLimiter,
  idParam,
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Please choose a star rating').toInt(),
  body('comment')
    .isString()
    .withMessage('Please write a short review')
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Review must be between 5 and 1000 characters'),
  body('name').optional().isString().trim().isLength({ max: 60 }).withMessage('Name is too long'),
  body('website').optional().isString(),
  validate,
  createReview
);

// Mounted at /api/reviews (admin moderation)
const router = Router();

router.patch(
  '/:id',
  protect,
  adminOnly,
  idParam,
  body('status').isIn(['visible', 'hidden']).withMessage('Status must be "visible" or "hidden"'),
  validate,
  updateReviewStatus
);

router.delete('/:id', protect, adminOnly, idParam, validate, deleteReview);

export default router;

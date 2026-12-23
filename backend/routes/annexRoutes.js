import { Router } from 'express';
import { body, param } from 'express-validator';
import { listAnnexes, createAnnex, deleteAnnex } from '../controllers/annexController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', listAnnexes);

router.post(
  '/',
  protect,
  adminOnly,
  body('title').isString().trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('description').optional().isString().trim().isLength({ max: 1000 }),
  body('url')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Link must start with http:// or https://'),
  body('country').isString().trim().notEmpty().withMessage('Country is required'),
  body('province').isString().trim().notEmpty().withMessage('Province is required'),
  body('district').isString().trim().notEmpty().withMessage('District is required'),
  validate,
  createAnnex
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  param('id').isMongoId().withMessage('Invalid id'),
  validate,
  deleteAnnex
);

export default router;

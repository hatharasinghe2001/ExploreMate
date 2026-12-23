import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  listPlaces,
  getPlace,
  createPlace,
  updatePlace,
  deletePlace,
} from '../controllers/placeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { PLACE_IMAGE_URL_PREFIX } from '../middleware/uploadMiddleware.js';

const router = Router();

// An image is either a file uploaded to this server or an external http(s) URL.
const UPLOADED_IMAGE = new RegExp(
  `^${PLACE_IMAGE_URL_PREFIX.replace(/\//g, '\\/')}[0-9a-f-]{36}\\.(jpg|png|webp|gif)$`
);
const isImageUrl = (value) => {
  if (typeof value !== 'string') return false;
  if (UPLOADED_IMAGE.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

// Fields shared by create and update.
const placeFields = [
  body('name').isString().withMessage('Name is required').trim().notEmpty().withMessage('Name is required').isLength({ max: 120 }),
  body('category').isString().withMessage('Category is required').trim().notEmpty().withMessage('Category is required'),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('address').optional().isString().trim().isLength({ max: 200 }),
  body('images')
    .optional()
    .isArray({ max: 20 })
    .withMessage('A place can have at most 20 images'),
  body('images.*')
    .custom(isImageUrl)
    .withMessage('Each image must be an uploaded image or an http(s) link'),
  body('lat')
    .optional({ values: 'falsy' })
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90')
    .toFloat(),
  body('lon')
    .optional({ values: 'falsy' })
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180')
    .toFloat(),
];

const idParam = param('id').isMongoId().withMessage('Invalid id');

router.get('/', listPlaces);

router.get('/:id', idParam, validate, getPlace);

router.post(
  '/',
  protect,
  adminOnly,
  ...placeFields,
  body('country').isString().trim().notEmpty().withMessage('Country is required'),
  body('province').isString().trim().notEmpty().withMessage('Province is required'),
  body('district').isString().trim().notEmpty().withMessage('District is required'),
  validate,
  createPlace
);

router.put('/:id', protect, adminOnly, idParam, ...placeFields, validate, updatePlace);

router.delete('/:id', protect, adminOnly, idParam, validate, deletePlace);

export default router;

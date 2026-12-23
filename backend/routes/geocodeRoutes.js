import { Router } from 'express';
import { query } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { searchPlaces, reverseGeocode } from '../services/mapService.js';

const router = Router();

// Admin-only (used when adding/editing places) and rate limited, to respect
// the free Nominatim service.
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many location lookups. Wait a minute and try again.' },
});

router.use(protect, adminOnly, limiter);

// GET /api/geocode/search?q=Temple of the Tooth&country=LK&district=Kandy
router.get(
  '/search',
  query('q').isString().trim().isLength({ min: 2, max: 200 }).withMessage('Enter a place to search for'),
  query('country').optional().isString().isLength({ min: 2, max: 2 }),
  query('district').optional().isString().isLength({ max: 60 }),
  validate,
  async (req, res) => {
    try {
      const results = await searchPlaces(req.query.q, req.query.country, req.query.district);
      res.json({ results });
    } catch {
      res.status(502).json({ message: 'Location search is unavailable right now. Try again shortly.' });
    }
  }
);

// GET /api/geocode/reverse?lat=7.29&lon=80.64
router.get(
  '/reverse',
  query('lat').isFloat({ min: -90, max: 90 }).toFloat(),
  query('lon').isFloat({ min: -180, max: 180 }).toFloat(),
  validate,
  async (req, res) => {
    try {
      // Express 5's req.query is read-only, so validator sanitisers can't
      // convert it in place; parse the (already validated) values here.
      const result = await reverseGeocode(Number(req.query.lat), Number(req.query.lon));
      res.json({ result });
    } catch {
      res.status(502).json({ message: 'Address lookup is unavailable right now.' });
    }
  }
);

export default router;

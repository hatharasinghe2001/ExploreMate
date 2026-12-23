import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { uploadPlaceImages, storedImageUrls } from '../middleware/uploadMiddleware.js';

const router = Router();

// POST /api/uploads/place-images  (admin only, multipart field "images")
// Returns the URLs to store in a place's `images` list.
router.post('/place-images', protect, adminOnly, uploadPlaceImages, async (req, res) => {
  const files = req.files ?? [];
  if (files.length === 0) {
    return res.status(400).json({ message: 'No images received' });
  }
  return res.status(201).json({ urls: await storedImageUrls(files) });
});

export default router;

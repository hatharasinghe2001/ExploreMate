import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Place from '../models/Place.js';

// GET /api/places/:id/reviews  (public; admins also see hidden reviews)
export async function listReviews(req, res) {
  const placeId = new mongoose.Types.ObjectId(String(req.params.id));
  const isAdmin = req.user?.role === 'admin';
  const filter = { place: placeId, ...(isAdmin ? {} : { status: 'visible' }) };

  const [reviews, breakdownRows] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).limit(200),
    Review.aggregate([
      { $match: { place: placeId, status: 'visible' } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  // Star breakdown (visible reviews only): { 5: n, 4: n, ... }
  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let sum = 0;
  for (const row of breakdownRows) {
    breakdown[row._id] = row.count;
    total += row.count;
    sum += row._id * row.count;
  }

  res.json({
    reviews,
    summary: {
      average: total ? Math.round((sum / total) * 10) / 10 : 0,
      count: total,
      breakdown,
    },
  });
}

// POST /api/places/:id/reviews  (public)
export async function createReview(req, res) {
  // Honeypot: bots fill the hidden "website" field. Pretend success.
  if (req.body.website) return res.status(201).json({ message: 'Thank you for your review!' });

  const placeExists = await Place.exists({ _id: req.params.id });
  if (!placeExists) return res.status(404).json({ message: 'Place not found' });

  const { name, rating, comment } = req.body;
  const review = await Review.create({ place: req.params.id, name, rating, comment });
  return res.status(201).json({ message: 'Thank you for your review!', review });
}

// PATCH /api/reviews/:id  { status }  (admin)
export async function updateReviewStatus(req, res) {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!review) return res.status(404).json({ message: 'Review not found' });
  return res.json({ review });
}

// DELETE /api/reviews/:id  (admin)
export async function deleteReview(req, res) {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  return res.json({ message: 'Review deleted' });
}

import Feedback from '../models/Feedback.js';

// POST /api/feedback  (public)
export async function createFeedback(req, res) {
  // Honeypot: real visitors never see/fill the "website" field. Pretend
  // success so bots don't learn they were blocked.
  if (req.body.website) return res.status(201).json({ message: 'Thank you for your feedback!' });

  const { type, rating, message, name, email, page } = req.body;
  await Feedback.create({ type, rating, message, name, email, page });
  return res.status(201).json({ message: 'Thank you for your feedback!' });
}

// GET /api/feedback?status=new  (admin)
export async function listFeedback(req, res) {
  const filter = {};
  if (req.query.status === 'new' || req.query.status === 'read') filter.status = req.query.status;

  const [feedback, newCount, total] = await Promise.all([
    Feedback.find(filter).sort({ createdAt: -1 }).limit(200),
    Feedback.countDocuments({ status: 'new' }),
    Feedback.countDocuments(),
  ]);
  res.json({ feedback, counts: { new: newCount, total } });
}

// PATCH /api/feedback/:id  { status }  (admin)
export async function updateFeedbackStatus(req, res) {
  const item = await Feedback.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ message: 'Feedback not found' });
  return res.json({ feedback: item });
}

// DELETE /api/feedback/:id  (admin)
export async function deleteFeedback(req, res) {
  const item = await Feedback.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Feedback not found' });
  return res.json({ message: 'Feedback deleted' });
}

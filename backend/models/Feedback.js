import mongoose from 'mongoose';

export const FEEDBACK_TYPES = ['suggestion', 'bug', 'place', 'other'];

// Feedback anyone can send (no account needed). Admins review it.
const feedbackSchema = new mongoose.Schema(
  {
    type: { type: String, enum: FEEDBACK_TYPES, default: 'other' },
    rating: { type: Number, min: 1, max: 5 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    name: { type: String, trim: true, maxlength: 80, default: '' },
    email: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
    // Page the feedback was sent from (e.g. "/places/…").
    page: { type: String, trim: true, maxlength: 300, default: '' },
    status: { type: String, enum: ['new', 'read'], default: 'new' },
  },
  { timestamps: true }
);

feedbackSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Feedback', feedbackSchema);

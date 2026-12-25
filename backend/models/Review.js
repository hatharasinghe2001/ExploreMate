import mongoose from 'mongoose';

// A public review of a visiting place. Anyone can post; admins can hide or
// delete reviews (only "visible" ones are shown to the public).
const reviewSchema = new mongoose.Schema(
  {
    place: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true, index: true },
    name: { type: String, trim: true, maxlength: 60, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['visible', 'hidden'], default: 'visible' },
  },
  { timestamps: true }
);

reviewSchema.index({ place: 1, status: 1, createdAt: -1 });

// Average rating + count of visible reviews for the given place ids.
// Returns a Map: placeId string -> { average, count }.
reviewSchema.statics.summaries = async function summaries(placeIds) {
  if (placeIds.length === 0) return new Map();
  const rows = await this.aggregate([
    { $match: { place: { $in: placeIds }, status: 'visible' } },
    { $group: { _id: '$place', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return new Map(
    rows.map((r) => [String(r._id), { average: Math.round(r.average * 10) / 10, count: r.count }])
  );
};

export default mongoose.model('Review', reviewSchema);

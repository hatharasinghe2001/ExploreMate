import mongoose from 'mongoose';

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    category: { type: String, required: true, trim: true, maxlength: 50 },
    address: { type: String, trim: true, maxlength: 200, default: '' },
    // Image URLs: uploaded files ("/uploads/places/…") or external http(s) links.
    // The first image is used as the cover.
    images: {
      type: [{ type: String, trim: true, maxlength: 500 }],
      default: [],
      validate: [(v) => v.length <= 20, 'A place can have at most 20 images'],
    },
    // Legacy single image (places created before `images` existed).
    imageUrl: { type: String, trim: true, maxlength: 500, default: '' },
    location: {
      lat: { type: Number, min: -90, max: 90 },
      lon: { type: Number, min: -180, max: 180 },
    },
    country: { type: String, required: true, uppercase: true, trim: true },
    province: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

placeSchema.index({ country: 1, province: 1, district: 1, name: 1 });

// Merge the legacy imageUrl into images for API responses.
placeSchema.set('toJSON', {
  transform: (doc, ret) => {
    if ((!ret.images || ret.images.length === 0) && ret.imageUrl) ret.images = [ret.imageUrl];
    delete ret.imageUrl;
    return ret;
  },
});

export default mongoose.model('Place', placeSchema);

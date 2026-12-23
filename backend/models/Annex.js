import mongoose from 'mongoose';

// An annex is a supporting document/link attached to a district
// (e.g. a guide PDF, map, brochure or official notice).
const annexSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    country: { type: String, required: true, uppercase: true, trim: true },
    province: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

annexSchema.index({ country: 1, province: 1, district: 1 });

export default mongoose.model('Annex', annexSchema);

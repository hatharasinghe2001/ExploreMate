import { v2 as cloudinary } from 'cloudinary';

// Cloudinary is used for uploaded place images when all three keys are set
// (needed on hosts like Render whose local disk is wiped on every deploy).
// Without them, images are stored in backend/uploads instead.
export const cloudinaryEnabled = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export const CLOUDINARY_FOLDER = 'exploremate/places';

export default cloudinary;

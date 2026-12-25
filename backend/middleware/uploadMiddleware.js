import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import cloudinary, { cloudinaryEnabled, CLOUDINARY_FOLDER } from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const UPLOAD_ROOT = process.env.VERCEL ? '/tmp/uploads' : path.resolve(__dirname, '..', 'uploads');export const PLACE_IMAGE_DIR = path.join(UPLOAD_ROOT, 'places');
export const PLACE_IMAGE_URL_PREFIX = '/uploads/places/';

if (!cloudinaryEnabled) fs.mkdirSync(PLACE_IMAGE_DIR, { recursive: true });

// Only these image types are accepted; the saved extension comes from the
// detected MIME type, never from the user's file name.
const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

// With Cloudinary, files are kept in memory and streamed to Cloudinary;
// otherwise they're written to backend/uploads/places.
const storage = cloudinaryEnabled
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: PLACE_IMAGE_DIR,
      filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
    });

export const uploadPlaceImages = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) return cb(null, true);
    const err = new Error('Only JPG, PNG, WebP or GIF images are allowed');
    err.status = 400;
    return cb(err);
  },
}).array('images', 10);

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: CLOUDINARY_FOLDER, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(file.buffer);
  });
}

// Returns the public URLs for files received by uploadPlaceImages.
export async function storedImageUrls(files) {
  if (cloudinaryEnabled) return Promise.all(files.map(uploadToCloudinary));
  return files.map((f) => `${PLACE_IMAGE_URL_PREFIX}${f.filename}`);
}

// Cloudinary public id from a delivery URL in our folder, e.g.
// https://res.cloudinary.com/<cloud>/image/upload/v123/exploremate/places/abc.jpg
function cloudinaryPublicId(url) {
  const marker = '/image/upload/';
  const i = url.indexOf(marker);
  if (!url.startsWith('https://res.cloudinary.com/') || i === -1) return null;
  const id = url
    .slice(i + marker.length)
    .replace(/^v\d+\//, '')
    .replace(/\.[a-z0-9]+$/i, '');
  return id.startsWith(`${CLOUDINARY_FOLDER}/`) ? id : null;
}

// Deletes images we stored (local files or our Cloudinary folder).
// External links (e.g. Wikimedia) are ignored.
export function deletePlaceImages(urls = []) {
  for (const url of urls) {
    if (typeof url !== 'string') continue;
    if (url.startsWith(PLACE_IMAGE_URL_PREFIX)) {
      // basename() prevents "../" from escaping the uploads folder.
      const file = path.join(PLACE_IMAGE_DIR, path.basename(url));
      fs.promises.unlink(file).catch(() => {});
    } else if (cloudinaryEnabled) {
      const publicId = cloudinaryPublicId(url);
      if (publicId) cloudinary.uploader.destroy(publicId).catch(() => {});
    }
  }
}

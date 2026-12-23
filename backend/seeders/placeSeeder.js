// Loads the starter visiting places (data/places-lk.json) into MongoDB.
//
// Usage (from the backend folder):
//   npm run seed:places
//
// Safe to run repeatedly: a place is skipped if one with the same name
// already exists in the same district, so admin edits are never overwritten.
//
// The data was compiled from Wikipedia (text, CC BY-SA 4.0) and Wikimedia
// Commons (freely licensed photos); each place's description credits its
// sources and photographers as those licences require.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Place from '../models/Place.js';
import User from '../models/User.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'places-lk.json');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

try {
  const places = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  await mongoose.connect(process.env.MONGO_URI);

  const admin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });

  let added = 0;
  let skipped = 0;
  for (const p of places) {
    const exists = await Place.exists({
      district: p.district,
      name: { $regex: `^${escapeRegex(p.name)}$`, $options: 'i' },
    });
    if (exists) {
      skipped += 1;
      continue;
    }
    await Place.create({ ...p, createdBy: admin?._id });
    added += 1;
  }

  console.log(`Places added: ${added}, already present (skipped): ${skipped}, total in file: ${places.length}`);
} catch (err) {
  console.error('Seeding places failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

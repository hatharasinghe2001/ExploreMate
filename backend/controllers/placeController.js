import Place from '../models/Place.js';
import { deletePlaceImages } from '../middleware/uploadMiddleware.js';

const allImagesOf = (place) => [...(place.images ?? []), place.imageUrl].filter(Boolean);

// Turns optional lat/lon body values into a location object (or none).
function toLocation(lat, lon) {
  return typeof lat === 'number' && typeof lon === 'number' ? { lat, lon } : undefined;
}

// GET /api/places?country=LK&province=Central&district=Kandy
export async function listPlaces(req, res) {
  const filter = {};
  for (const key of ['country', 'province', 'district', 'category']) {
    const value = req.query[key];
    if (typeof value === 'string' && value) filter[key] = value;
  }
  if (filter.country) filter.country = filter.country.toUpperCase();

  const places = await Place.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ places });
}

// GET /api/places/:id
export async function getPlace(req, res) {
  const place = await Place.findById(req.params.id);
  if (!place) return res.status(404).json({ message: 'Place not found' });
  return res.json({ place });
}

// POST /api/places  (admin only)
export async function createPlace(req, res) {
  const { name, description, category, address, images, lat, lon, country, province, district } =
    req.body;

  const place = await Place.create({
    name,
    description,
    category,
    address,
    images: images ?? [],
    location: toLocation(lat, lon),
    country,
    province,
    district,
    createdBy: req.user._id,
  });

  res.status(201).json({ place });
}

// PUT /api/places/:id  (admin only) — replaces the editable fields.
export async function updatePlace(req, res) {
  const place = await Place.findById(req.params.id);
  if (!place) return res.status(404).json({ message: 'Place not found' });

  const { name, description, category, address, images, lat, lon } = req.body;
  const before = allImagesOf(place);

  place.name = name;
  place.description = description ?? '';
  place.category = category;
  place.address = address ?? '';
  place.images = images ?? [];
  place.imageUrl = '';
  place.location = toLocation(lat, lon);
  place.updatedBy = req.user._id;
  await place.save();

  // Remove uploaded files that are no longer used by this place.
  const kept = new Set(place.images);
  deletePlaceImages(before.filter((url) => !kept.has(url)));

  return res.json({ place });
}

// DELETE /api/places/:id  (admin only)
export async function deletePlace(req, res) {
  const place = await Place.findByIdAndDelete(req.params.id);
  if (!place) return res.status(404).json({ message: 'Place not found' });
  deletePlaceImages(allImagesOf(place));
  return res.json({ message: 'Place deleted' });
}

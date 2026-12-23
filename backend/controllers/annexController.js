import Annex from '../models/Annex.js';

// GET /api/annexes?country=LK&province=Central&district=Kandy
export async function listAnnexes(req, res) {
  const filter = {};
  for (const key of ['country', 'province', 'district']) {
    const value = req.query[key];
    if (typeof value === 'string' && value) filter[key] = value;
  }
  if (filter.country) filter.country = filter.country.toUpperCase();

  const annexes = await Annex.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ annexes });
}

// POST /api/annexes  (admin only)
export async function createAnnex(req, res) {
  const { title, description, url, country, province, district } = req.body;
  const annex = await Annex.create({
    title,
    description,
    url,
    country,
    province,
    district,
    createdBy: req.user._id,
  });
  res.status(201).json({ annex });
}

// DELETE /api/annexes/:id  (admin only)
export async function deleteAnnex(req, res) {
  const annex = await Annex.findByIdAndDelete(req.params.id);
  if (!annex) return res.status(404).json({ message: 'Annex not found' });
  return res.json({ message: 'Annex deleted' });
}

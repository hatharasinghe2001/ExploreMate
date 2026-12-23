import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Requires a valid "Authorization: Bearer <token>" header; sets req.user.
export async function protect(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Not signed in' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Session expired, please sign in again' });
  }

  const user = await User.findById(payload.id);
  if (!user) return res.status(401).json({ message: 'Account no longer exists' });

  req.user = user;
  return next();
}

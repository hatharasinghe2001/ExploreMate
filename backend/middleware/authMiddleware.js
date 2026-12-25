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

// Like `protect`, but never rejects: sets req.user when a valid token is
// sent, otherwise continues as a visitor.
export async function optionalAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (user) req.user = user;
  } catch {
    // Invalid or expired token: treat as a visitor.
  }
  return next();
}

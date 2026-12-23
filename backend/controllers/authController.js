import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  role: user.role,
  createdAt: user.createdAt,
});

// POST /api/auth/login  { username, password }
export async function login(req, res) {
  const { username, password } = req.body;
  const user = await User.findOne({ username: username.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Incorrect username or password' });
  }

  return res.json({ token: generateToken(user), user: publicUser(user) });
}

// GET /api/auth/me
export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

// PUT /api/auth/password  { currentPassword, newPassword }
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();
  return res.json({ message: 'Password changed' });
}

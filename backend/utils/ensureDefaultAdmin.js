import User from '../models/User.js';

// Creates the default admin from ADMIN_USERNAME / ADMIN_PASSWORD in .env
// if that account doesn't exist yet. An existing account is left alone,
// so a password changed from the dashboard is not reset on restart.
export default async function ensureDefaultAdmin() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) return;

  if (username.length < 3 || password.length < 8) {
    console.warn(
      'Default admin not created: ADMIN_USERNAME needs 3+ characters and ADMIN_PASSWORD 8+.'
    );
    return;
  }

  try {
    const exists = await User.exists({ username });
    if (exists) return;

    await User.create({ username, password, role: 'admin' });
    console.log(`Default admin "${username}" created from .env`);
  } catch (err) {
    // Don't stop the server from starting; just report why.
    console.error(`Could not create default admin "${username}": ${err.message}`);
  }
}

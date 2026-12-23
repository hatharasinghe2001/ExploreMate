// Creates an admin account, or resets the password if the username exists.
//
// Usage (from the backend folder):
//   npm run create-admin -- <username> <password>
// or set ADMIN_USERNAME and ADMIN_PASSWORD in .env and run:
//   npm run create-admin
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const username = (process.argv[2] ?? process.env.ADMIN_USERNAME ?? '').trim().toLowerCase();
const password = process.argv[3] ?? process.env.ADMIN_PASSWORD ?? '';

if (username.length < 3 || password.length < 8) {
  console.error(
    'Usage: npm run create-admin -- <username> <password>\n' +
      'Username must be at least 3 characters and password at least 8.'
  );
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);

  let user = await User.findOne({ username });
  if (user) {
    user.password = password;
    user.role = 'admin';
    await user.save();
    console.log(`Updated existing user "${username}" as admin with the new password.`);
  } else {
    user = await User.create({ username, password, role: 'admin' });
    console.log(`Created admin "${username}".`);
  }
} catch (err) {
  console.error('Failed to create admin:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

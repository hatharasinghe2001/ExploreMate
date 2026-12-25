import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import placeRoutes from './routes/placeRoutes.js';
import annexRoutes from './routes/annexRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import geocodeRoutes from './routes/geocodeRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import reviewRoutes, { placeReviewRouter } from './routes/reviewRoutes.js';
import { UPLOAD_ROOT } from './middleware/uploadMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Hosts like Render put a proxy in front of the app; trust it so rate limits
// see each visitor's real IP address.
app.set('trust proxy', 1);

// CLIENT_URL may list several frontend origins, separated by commas.
const allowedOrigins = (process.env.CLIENT_URL ?? '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Allow the frontend (another origin in production) to display uploaded images.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : false }));

app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
    res.json({
        message: 'ExploreMate API is running'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'Backend is working'
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/places/:id/reviews', placeReviewRouter);
app.use('/api/places', placeRoutes);
app.use('/api/annexes', annexRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/geocode', geocodeRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/reviews', reviewRoutes);

// Uploaded files (place images).
app.use('/uploads', express.static(UPLOAD_ROOT, { dotfiles: 'deny', index: false, maxAge: '7d' }));

app.use(notFound);
app.use(errorHandler);

export default app;

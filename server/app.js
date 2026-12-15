/* Pietra Estates — Express API (shared by the local server and the Vercel function)
   Developed by Syed Muhammad Tayyab */
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { IS_PROD } from './lib/config.js';
import { errorHandler, notFound } from './lib/http.js';
import { getStore, storeInfo } from './store/index.js';
import { SLOTS, BOOKING_WINDOW_DAYS, MIN_NOTICE_HOURS } from './lib/slots.js';
import authRoutes from './routes/auth.js';
import residenceRoutes from './routes/residences.js';
import viewingRoutes from './routes/viewings.js';
import leadRoutes from './routes/leads.js';
import adminRoutes from './routes/admin.js';
import imageRoutes from './routes/images.js';

const app = express();
app.set('trust proxy', 1); // behind Vercel's proxy: needed for correct IPs and rate limiting
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true }));
app.use(compression());
app.use(express.json({ limit: '400kb' }));
if (!IS_PROD) {
  app.use('/api', (req, res, next) => {
    const t = Date.now();
    res.on('finish', () => console.log(`[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - t}ms`));
    next();
  });
}

// Every API request gets the database (opened once, then reused).
app.use('/api', async (req, res, next) => {
  try {
    req.db = await getStore();
    next();
  } catch (err) {
    console.error('[store] Could not open the database:', err);
    res.status(503).json({ message: `Database unavailable: ${err.message}` });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, store: storeInfo.mode, warning: storeInfo.warning, time: new Date().toISOString() }));
app.get('/api/config', (_req, res) => res.json({ slots: SLOTS, bookingWindowDays: BOOKING_WINDOW_DAYS, minNoticeHours: MIN_NOTICE_HOURS, currency: 'USD' }));
app.use('/api/auth', authRoutes);
app.use('/api/residences', residenceRoutes);
app.use('/api/viewings', viewingRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/images', imageRoutes);
app.use('/api', notFound);
app.use(errorHandler);

export default app;

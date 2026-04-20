/* ─────────────────────────────────────────────────────────────
   SocialShield AI — Express Backend
   Entry point: server.js
───────────────────────────────────────────────────────────── */
require('dotenv').config();
require('express-async-errors');

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const connectDB  = require('./config/db');
const { globalLimiter, analysisLimiter } = require('./middleware/rateLimiter');

const analyzeRouter = require('./routes/analyze');
const statsRouter   = require('./routes/stats');

const app  = express();
const PORT = process.env.PORT || 5000;

/* ── Security headers ─────────────────────────────────── */
app.use(helmet());

/* ── CORS ─────────────────────────────────────────────── */
app.use(cors({
  origin:         process.env.FRONTEND_URL || 'http://localhost:3000',
  methods:        ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

/* ── Rate limiting (global) ───────────────────────────── */
app.use(globalLimiter);

/* ── Body parsers ─────────────────────────────────────── */
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

/* ── HTTP logger ──────────────────────────────────────── */
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

/* ── Routes ───────────────────────────────────────────── */
app.use('/api/analyze-account', analysisLimiter, analyzeRouter);
app.use('/api/stats',           statsRouter);

/* Health check */
app.get('/api/health', (req, res) => {
  res.json({
    status:      'online',
    service:     'SocialShield AI Backend',
    version:     '2.0.0',
    ml_service:  process.env.ML_SERVICE_URL || 'http://localhost:8000',
    db:          require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp:   new Date().toISOString(),
  });
});

/* ── 404 handler ──────────────────────────────────────── */
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

/* ── Global error handler ─────────────────────────────── */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    error:   err.message || 'Internal Server Error',
    code:    err.code    || 'INTERNAL_ERROR',
  });
});

/* ── Start ────────────────────────────────────────────── */
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n[SERVER] ✅  SocialShield AI Backend — port ${PORT}`);
    console.log(`[ML]     ML Service URL : ${process.env.ML_SERVICE_URL || 'http://localhost:8000'}`);
    console.log(`[ENV]    Mode           : ${process.env.NODE_ENV || 'development'}\n`);
  });
};

start();

module.exports = app;

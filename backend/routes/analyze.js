const express        = require('express');
const axios          = require('axios');
const Joi            = require('joi');
const mongoose       = require('mongoose');
const AnalysisResult = require('../models/AnalysisResult');

const router = express.Router();

/* ── Validation schema ────────────────────────────────── */
const schema = Joi.object({
  username: Joi.string()
    .pattern(/^[a-zA-Z0-9._]{1,30}$/)
    .required()
    .messages({
      'string.pattern.base': 'Username may only contain letters, numbers, dots and underscores (max 30 chars).',
    }),
  use_cache: Joi.boolean().default(true),
});

/* ── POST /api/analyze-account ────────────────────────── */
router.post('/', async (req, res) => {
  /* 1. Validate */
  const { error, value } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error:   'Validation failed',
      message: error.details[0].message,
    });
  }

  const { username: raw, use_cache } = value;
  const username = raw.toLowerCase().replace(/^@/, '');

  /* 2. Check MongoDB cache (30-minute window) */
  const dbReady = mongoose.connection.readyState === 1;
  if (use_cache && dbReady) {
    try {
      const cached = await AnalysisResult
        .findOne({
          username,
          createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) },
        })
        .sort({ createdAt: -1 });

      if (cached) {
        return res.json({ ...cached.result, cached: true, cachedAt: cached.createdAt });
      }
    } catch (e) {
      console.warn('[CACHE] Cache read error:', e.message);
    }
  }

  /* 3. Forward to ML service */
  const mlUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
  try {
    const { data } = await axios.post(
      `${mlUrl}/analyze`,
      { username },
      { timeout: 30000, headers: { 'Content-Type': 'application/json' } }
    );

    const enriched = buildEnrichedResult(username, data);

    /* 4. Persist to MongoDB */
    if (dbReady) {
      AnalysisResult.create({
        username,
        result:  enriched,
        ip_hash: hashIP(req.ip),
      }).catch(e => console.warn('[DB] Save error:', e.message));
    }

    return res.json(enriched);

  } catch (mlErr) {
    console.warn('[ML] Service unavailable:', mlErr.message);

    /* 5. Fallback heuristic (no ML service) */
    const fallback = heuristicFallback(username);
    return res.json(fallback);
  }
});

/* ── GET /api/analyze-account/:username ───────────────── */
router.get('/:username', async (req, res) => {
  const username = req.params.username.toLowerCase();
  const dbReady  = mongoose.connection.readyState === 1;

  if (!dbReady) {
    return res.status(503).json({ error: 'Database not connected.' });
  }

  const record = await AnalysisResult.findOne({ username }).sort({ createdAt: -1 });
  if (!record) {
    return res.status(404).json({ error: `No analysis found for @${username}.` });
  }
  return res.json(record.result);
});

/* ── helpers ──────────────────────────────────────────── */
function getRiskLevel(p) {
  if (p >= 0.8) return 'Critical';
  if (p >= 0.6) return 'High';
  if (p >= 0.4) return 'Medium';
  return 'Low';
}

function buildEnrichedResult(username, mlData) {
  const p  = mlData.probability ?? 0;
  const d  = mlData.details     ?? {};
  const fs = d.feature_model_score  ?? p;
  const as = d.activity_model_score ?? p;
  const ts = d.text_model_score     ?? p;

  return {
    username,
    prediction:    mlData.prediction ?? (p > 0.5 ? 'Fake' : 'Real'),
    probability:   p,
    risk_level:    getRiskLevel(p),
    details: {
      ...d,
      explanation: d.explanation ?? [
        `→ Feature Model  (40 %): scored ${Math.round(fs * 100)} % fake probability.`,
        `→ Activity Model (30 %): scored ${Math.round(as * 100)} % fake probability.`,
        `→ LLM Text Model (30 %): scored ${Math.round(ts * 100)} % fake probability.`,
        `→ Ensemble: ${Math.round(p * 100)} %`,
        `→ Verdict: ${mlData.prediction} account.`,
      ],
    },
    analyzed_at:   new Date().toISOString(),
    model_version: mlData.model_version ?? '2.0.0',
  };
}

function hashIP(ip) {
  const str  = (ip || '') + (process.env.HASH_SALT || 'ss_salt');
  let   hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}

function heuristicFallback(username) {
  const hasNums = /\d{3,}/.test(username);
  const hasBotKw = /(bot|spam|fake|follow|promo|crypto)/i.test(username);
  let score = 0.08;
  if (hasNums)  score += 0.28;
  if (hasBotKw) score += 0.38;
  score = Math.min(0.95, score);

  const isFake = score > 0.5;
  return {
    username,
    prediction:    isFake ? 'Fake' : 'Real',
    probability:   Math.round(score * 1000) / 1000,
    risk_level:    getRiskLevel(score),
    details: {
      signals:             isFake ? ['Heuristic fallback — ML service offline'] : [],
      feature_model_score: score,
      activity_model_score:score * 0.9,
      text_model_score:    score * 0.85,
      explanation:         ['→ ML service unavailable. Heuristic username analysis used.'],
    },
    analyzed_at:   new Date().toISOString(),
    model_version: 'heuristic-fallback',
    fallback:      true,
  };
}

module.exports = router;

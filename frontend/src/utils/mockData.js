/**
 * mockData.js
 * Generates a realistic fake-detection result for demo mode
 * (used when the backend / ML service is not running).
 */

const ALL_SIGNALS = [
  'High follower-following ratio imbalance',
  'Suspicious posting frequency patterns',
  'Low engagement rate relative to follower count',
  'Bio contains spam/promotional keywords',
  'No profile picture detected',
  'Account created very recently (< 30 days)',
  'Repetitive comment patterns detected',
  'Mass following behaviour detected',
  'Username contains excessive numbers',
  'Crypto / investment promotion found in bio',
  'Bot-style username naming pattern',
  'Zero posts on account',
];

/**
 * @param {string} username
 * @returns {object} analysis result shaped exactly like the real API response
 */
export function generateMockResult(username) {
  const hasBotKw = /(bot|fake|follow|spam|promo|crypto)/i.test(username);
  const hasNums  = /\d{3,}/.test(username);
  const isLong   = username.length > 20;

  // Build a deterministic-ish probability
  let base = 0.08;
  if (hasBotKw) base += 0.38;
  if (hasNums)  base += 0.22;
  if (isLong)   base += 0.10;
  // Add small noise so repeated calls feel different
  const prob = Math.min(0.97, Math.max(0.04, base + (Math.random() * 0.18 - 0.09)));
  const isFake = prob > 0.5;

  const riskLevel =
    prob >= 0.8 ? 'Critical' :
    prob >= 0.6 ? 'High'     :
    prob >= 0.4 ? 'Medium'   : 'Low';

  const signalCount = isFake ? Math.floor(Math.random() * 5) + 3 : Math.floor(Math.random() * 2);
  const signals = ALL_SIGNALS.slice(0, signalCount);

  const fs = Math.min(0.99, prob * (0.9  + Math.random() * 0.2));
  const as = Math.min(0.99, prob * (0.85 + Math.random() * 0.3));
  const ts = Math.min(0.99, prob * (0.80 + Math.random() * 0.4));

  const engRate = isFake ? 0.001 : 0.032;
  const ratio   = isFake ? Math.floor(Math.random() * 40 + 15) : Math.floor(Math.random() * 2 + 1);

  return {
    username,
    prediction:  isFake ? 'Fake' : 'Real',
    probability: Math.round(prob * 1000) / 1000,
    risk_level:  riskLevel,
    details: {
      /* dimension scores (0-1, higher = more suspicious) */
      profile_score:    Math.min(1, fs * 0.9),
      activity_score:   Math.min(1, as),
      follower_score:   Math.min(1, isFake ? 0.75 : 0.15),
      engagement_score: isFake ? 0.88 : 0.12,
      text_score:       Math.min(1, ts),
      behavior_score:   isFake ? 0.72 : 0.08,

      /* individual model outputs */
      feature_model_score:  Math.round(fs  * 1000) / 1000,
      activity_model_score: Math.round(as  * 1000) / 1000,
      text_model_score:     Math.round(ts  * 1000) / 1000,

      /* human-readable metrics */
      engagement_rate:  isFake ? `Very Low (${(engRate * 100).toFixed(2)}%)` : `Normal (${(engRate * 100).toFixed(1)}%)`,
      followers_ratio:  `1:${ratio}`,
      low_engagement:   isFake,
      suspicious_ratio: isFake,
      spam_bio:         isFake && Math.random() > 0.35,
      has_profile_pic:  !isFake || Math.random() > 0.55,
      account_age:      isFake ? `${Math.floor(Math.random() * 25) + 2} days` : `${Math.floor(Math.random() * 3) + 1} years`,
      new_account:      isFake && Math.random() > 0.3,
      spam_comments:    isFake && Math.random() > 0.4,

      signals,

      explanation: [
        `→ Feature Model  (40 %): Profile & behaviour analysis scored ${Math.round(fs * 100)} % fake probability.`,
        `→ Activity Model (30 %): Engagement & posting patterns scored ${Math.round(as * 100)} % fake probability.`,
        `→ LLM Text Model (30 %): Bio & content analysis scored ${Math.round(ts * 100)} % fake probability.`,
        `→ Ensemble: F = 0.40×${Math.round(fs*100)}% + 0.30×${Math.round(as*100)}% + 0.30×${Math.round(ts*100)}% = ${Math.round(prob*100)}%`,
        `→ Verdict: @${username} classified as ${isFake ? 'FAKE' : 'REAL'} with ${Math.round(prob * 100)} % confidence.`,
      ],
    },
    analyzed_at:   new Date().toISOString(),
    model_version: 'demo-2.0',
    demo_mode:     true,
  };
}

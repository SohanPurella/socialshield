"""
ensemble.py
Combines FeatureDetector + ActivityModel + TextAnalyzer.
Final Score = 0.40 × Feature + 0.30 × Activity + 0.30 × Text
"""
from datetime import datetime
from typing import Any, Dict


class EnsembleDetector:
    W_FEAT = 0.40
    W_ACT  = 0.30
    W_TEXT = 0.30

    def __init__(self, feature_detector, text_analyzer):
        self.fd = feature_detector
        self.ta = text_analyzer

    # ── main pipeline ──────────────────────────────────────────
    def predict(self, username: str, features: Dict, req: Any) -> dict:
        raw = features.get('_raw', {})

        # ─ Model 1: Feature (XGBoost / RF / heuristic)
        feat_res   = self.fd.predict(features)
        feat_score = feat_res['probability']

        # ─ Model 2: Activity (heuristic MLP)
        act_score = self._activity_score(features)

        # ─ Model 3: Text LLM
        bio_res  = self.ta.analyze_bio(req.bio or '')
        bulk_res = self.ta.analyze_bulk((req.captions or []) + (req.comments or []))
        txt_score = max(bio_res['probability'], bulk_res.get('avg_fake_prob', 0.05))

        # ─ Ensemble fusion
        final = (self.W_FEAT * feat_score +
                 self.W_ACT  * act_score  +
                 self.W_TEXT * txt_score)
        final = round(float(min(0.99, max(0.01, final))), 3)

        isFake     = final > 0.5
        prediction = 'Fake' if isFake else 'Real'
        risk_level = self._risk(final)
        signals    = self._signals(features, raw, bio_res, bulk_res)

        return {
            'username':    username,
            'prediction':  prediction,
            'probability': final,
            'risk_level':  risk_level,
            'details': {
                # dimension scores
                'profile_score':    round(min(1, feat_score * 0.9 + features.get('no_profile_pic', 0) * 0.1), 3),
                'activity_score':   round(act_score,  3),
                'follower_score':   round(min(1, features.get('suspicious_ratio', 0) * 0.6 + features.get('follower_ratio', 0) * 0.4), 3),
                'engagement_score': round(min(1, max(0, 1 - features.get('engagement_rate', 0.5))), 3),
                'text_score':       round(txt_score,  3),
                'behavior_score':   round(min(1, features.get('mass_following', 0) * 0.4 + features.get('bot_username', 0) * 0.6), 3),
                # individual model scores
                'feature_model_score':  round(feat_score, 3),
                'activity_model_score': round(act_score,  3),
                'text_model_score':     round(txt_score,  3),
                # human-readable
                'engagement_rate':  self._fmt_eng(raw.get('eng_rate', 0)),
                'followers_ratio':  f"1:{round(raw.get('ratio', 1), 1)}",
                'low_engagement':   raw.get('eng_rate', 0.05) < 0.01,
                'suspicious_ratio': bool(features.get('suspicious_ratio', 0) > 0.5),
                'spam_bio':         bio_res['class'] != 'normal',
                'has_profile_pic':  bool(raw.get('has_pic', True)),
                'account_age':      f"{raw.get('age_days', 365)} days",
                'new_account':      raw.get('age_days', 365) < 30,
                'spam_comments':    bulk_res.get('spam_ratio', 0) > 0.3,
                'signals':          signals,
                'explanation':      self._explanation(username, feat_score, act_score, txt_score, final, prediction),
            },
            'analyzed_at':   datetime.utcnow().isoformat(),
            'model_version': '2.0.0',
        }

    # ── activity model (MLP heuristic) ─────────────────────────
    def _activity_score(self, f: Dict) -> float:
        score = 0.0
        eng = f.get('engagement_rate', 0.5)
        if   eng < 0.15: score += 0.35
        elif eng < 0.30: score += 0.14
        score += f.get('mass_following',    0) * 0.20
        score += f.get('follower_ratio',    0) * 0.14 if f.get('follower_ratio', 0) > 0.3 else 0
        score += f.get('zero_posts',        0) * 0.14
        pf = f.get('posting_freq', 0)
        if pf > 0.80: score += 0.09
        elif pf < 0.02: score += 0.07
        return float(min(0.99, max(0.01, score)))

    # ── signal generation ───────────────────────────────────────
    def _signals(self, f, raw, bio, bulk) -> list:
        s = []
        if f.get('mass_following', 0)    > 0.5: s.append('Mass following behaviour detected')
        if f.get('suspicious_ratio', 0)  > 0.5: s.append(f"High follower imbalance (1:{round(raw.get('ratio',0),1)})")
        if raw.get('eng_rate', 1)        < 0.005: s.append('Critically low engagement rate (<0.5%)')
        elif raw.get('eng_rate', 1)      < 0.010: s.append('Low engagement rate (<1%)')
        if f.get('no_profile_pic', 0)    > 0.5: s.append('No profile picture')
        if f.get('bot_username', 0)      > 0.5: s.append('Username matches bot naming patterns')
        if f.get('bio_spam', 0)          > 0.3: s.append('Spam/promotional keywords in bio')
        if f.get('zero_posts', 0)        > 0.5: s.append('Account has zero posts')
        if f.get('new_mass_follow', 0)   > 0.5: s.append('New account with mass following activity')
        if f.get('account_age_score', 0) > 0.7: s.append(f"Very new account ({raw.get('age_days',0)} days old)")
        if bio.get('class') == 'scam':           s.append('Scam indicators in bio text')
        elif bio.get('class') == 'promotion':    s.append('Crypto/promo content in bio')
        elif bio.get('class') == 'spam':         s.append('Spam language in bio')
        if bulk.get('spam_ratio', 0)     > 0.3:  s.append('Spam patterns in captions/comments')
        if f.get('has_numbers', 0)       > 0.5:  s.append('Username contains excessive numbers')
        return s[:10]

    def _fmt_eng(self, r: float) -> str:
        p = r * 100
        if p < 0.10: return f"Very Low ({p:.2f}%)"
        if p < 1.00: return f"Low ({p:.1f}%)"
        if p < 5.00: return f"Normal ({p:.1f}%)"
        return f"High ({p:.1f}%)"

    def _risk(self, p: float) -> str:
        if p >= 0.80: return 'Critical'
        if p >= 0.60: return 'High'
        if p >= 0.40: return 'Medium'
        return 'Low'

    def _explanation(self, u, fs, as_, ts, final, pred) -> list:
        return [
            f"→ Feature Model  (40 %): Profile & behaviour scored {round(fs*100)} % fake probability.",
            f"→ Activity Model (30 %): Engagement & posting scored {round(as_*100)} % fake probability.",
            f"→ LLM Text Model (30 %): Bio & content scored {round(ts*100)} % fake probability.",
            f"→ Ensemble: F = 0.40×{round(fs*100)}% + 0.30×{round(as_*100)}% + 0.30×{round(ts*100)}% = {round(final*100)}%",
            f"→ Verdict: @{u} classified as {pred.upper()} ({round(final*100)} % confidence).",
        ]

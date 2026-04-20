"""
feature_model.py
XGBoost + Random Forest fake-account classifier.
Falls back to weighted heuristic scoring if no trained model is found.
"""
import os
import re
from pathlib import Path

import numpy as np

try:
    import joblib
    JOBLIB_OK = True
except ImportError:
    JOBLIB_OK = False

MODEL_PATH = Path(__file__).parent.parent / "training" / "saved_models" / "feature_model.pkl"


class FeatureDetector:
    """Binary classifier on 25 profile/behaviour features."""

    def __init__(self):
        self._model   = None
        self._scaler  = None
        self._ready   = False
        self._mode    = 'heuristic'
        self._load()

    # ── public API ─────────────────────────────────────────────
    def predict(self, features: dict) -> dict:
        """Return {'probability': float, 'model': str}"""
        raw     = features.get('_raw', {})
        keys    = [k for k in features if not k.startswith('_')]
        X       = np.array([features[k] for k in keys], dtype=np.float32).reshape(1, -1)

        if self._model is not None and JOBLIB_OK:
            try:
                Xs = self._scaler.transform(X) if self._scaler else X
                prob = float(self._model.predict_proba(Xs)[0][1])
                return {'probability': prob, 'model': 'xgb_rf_ensemble'}
            except Exception as e:
                print(f"[FeatureDetector] predict error: {e}")

        return {'probability': self._heuristic(features), 'model': 'heuristic'}

    def is_ready(self) -> bool:
        return self._ready

    # ── private ────────────────────────────────────────────────
    def _load(self):
        if MODEL_PATH.exists() and JOBLIB_OK:
            try:
                saved         = joblib.load(MODEL_PATH)
                self._model   = saved.get('model')
                self._scaler  = saved.get('scaler')
                self._mode    = 'ml'
                self._ready   = True
                print(f"[FeatureDetector] Loaded trained model from {MODEL_PATH}")
                return
            except Exception as e:
                print(f"[FeatureDetector] Could not load model: {e}")
        print("[FeatureDetector] Using heuristic scoring (run training/train_models.py for ML mode).")
        self._ready = True

    def _heuristic(self, f: dict) -> float:
        weights = {
            'no_profile_pic':    0.12,
            'mass_following':    0.14,
            'bot_username':      0.18,
            'bio_spam':          0.14,
            'suspicious_ratio':  0.12,
            'high_follow_low_f': 0.10,
            'zero_posts':        0.08,
            'account_age_score': 0.06,
            'new_mass_follow':   0.10,
            'low_eng_high_f':    0.08,
        }
        score = sum(f.get(k, 0) * w for k, w in weights.items())

        eng = f.get('engagement_rate', 0.5)
        if eng < 0.10:
            score += 0.10
        elif eng > 0.70:
            score -= 0.04

        if f.get('has_numbers', 0) > 0.5:
            score += 0.07

        return float(min(0.99, max(0.01, score)))

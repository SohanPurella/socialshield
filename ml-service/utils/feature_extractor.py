"""
feature_extractor.py
Derives 25 numerical features from an AnalyzeRequest.
"""
import re
import math
import numpy as np
from typing import Dict, Any


class FeatureExtractor:
    """Extract 25 normalised (0-1) features from account data."""

    SPAM_KEYWORDS = [
        'follow back', 'followback', 'f4f', 'l4l', 'like4like',
        'dm for promo', 'get followers', 'buy followers', 'crypto',
        'bitcoin', 'investment', 'profit', 'earn money', 'passive income',
        'click link', 'free followers', 'gain followers',
    ]
    BOT_PATTERNS = [
        r'\d{4,}',
        r'[._]{2,}',
        r'(bot|spam|fake)',
        r'(follow|like|promo)\d+',
    ]

    # ── public API ─────────────────────────────────────────────
    def extract(self, req) -> Dict[str, Any]:
        uname = req.username.lower()
        bio   = req.bio or ''

        followers  = req.followers        or self._est_followers(uname)
        following  = req.following        or self._est_following(uname)
        posts      = req.posts_count      or self._est_posts(uname)
        avg_likes  = req.avg_likes        or self._est_likes(followers)
        avg_cmnts  = req.avg_comments     or self._est_comments(followers)
        has_pic    = req.has_profile_pic  if req.has_profile_pic  is not None else True
        is_private = req.is_private       if req.is_private       is not None else False
        age        = req.account_age_days or self._est_age(uname)

        eng_rate = (avg_likes + avg_cmnts * 2) / max(1, followers)
        ratio    = following / max(1, followers)

        f = {
            # ── profile
            'username_length':   len(uname) / 30.0,
            'has_numbers':       min(1.0, len(re.findall(r'\d', uname)) / 5.0),
            'no_profile_pic':    float(not has_pic),
            'bio_length':        min(1.0, len(bio) / 150.0),
            'has_external_link': float(bool(re.search(r'http|www|\.com|\.io', bio))),
            'is_private':        float(is_private),
            'account_age_score': max(0.0, 1.0 - age / 365.0),
            # ── activity
            'posts_count':       min(1.0, posts / 500.0),
            'engagement_rate':   min(1.0, max(0.0, eng_rate * 20)),
            'avg_likes_norm':    min(1.0, avg_likes / max(1, followers * 0.1)),
            'avg_comments_norm': min(1.0, avg_cmnts / max(1, followers * 0.01)),
            'posting_freq':      min(1.0, (posts / max(1, age)) / 10.0),
            # ── followers
            'log_followers':     min(1.0, math.log1p(followers) / 15.0),
            'log_following':     min(1.0, math.log1p(following) / 12.0),
            'follower_ratio':    min(1.0, ratio / 10.0),
            # ── bot signals
            'mass_following':    float(following > 5000 and followers < 1000),
            'bot_username':      self._bot_score(uname),
            'bio_spam':          self._spam_score(bio),
            'digit_ratio':       len(re.findall(r'\d', uname)) / max(1, len(uname)),
            'underscore_ratio':  uname.count('_') / max(1, len(uname)),
            # ── composite flags
            'suspicious_ratio':  float(ratio > 5 or ratio < 0.01),
            'zero_posts':        float(posts == 0),
            'high_follow_low_f': float(following > 1000 and followers < 100),
            'low_eng_high_f':    float(followers > 10000 and eng_rate < 0.001),
            'new_mass_follow':   float(age < 30 and following > 500),
        }

        # attach raw values for the ensemble to use in report generation
        f['_raw'] = {
            'followers':    followers,
            'following':    following,
            'posts':        posts,
            'avg_likes':    avg_likes,
            'eng_rate':     eng_rate,
            'age_days':     age,
            'has_pic':      has_pic,
            'ratio':        ratio,
        }
        return f

    def to_array(self, features: Dict) -> np.ndarray:
        keys = [k for k in features if not k.startswith('_')]
        return np.array([features[k] for k in keys], dtype=np.float32).reshape(1, -1)

    # ── private helpers ────────────────────────────────────────
    def _bot_score(self, uname: str) -> float:
        score = 0.0
        for p in self.BOT_PATTERNS:
            if re.search(p, uname, re.IGNORECASE):
                score += 0.25
        return min(1.0, score)

    def _spam_score(self, bio: str) -> float:
        if not bio:
            return 0.0
        low = bio.lower()
        hits = sum(1 for kw in self.SPAM_KEYWORDS if kw in low)
        return min(1.0, hits / 3.0)

    def _est_followers(self, u: str) -> int:
        s = sum(ord(c) for c in u)
        base = s % 50000
        if re.search(r'\d{3,}', u):
            base = min(base, 500)
        return max(1, base)

    def _est_following(self, u: str) -> int:
        s = sum(ord(c) for c in u) + 7
        if re.search(r'(bot|follow|spam)', u, re.IGNORECASE):
            return (s % 3000) + 2000
        return max(1, s % 1000)

    def _est_posts(self, u: str) -> int:
        return max(0, (sum(ord(c) for c in u) + 3) % 300)

    def _est_likes(self, followers: int) -> float:
        return followers * (0.03 if followers > 100000 else 0.05)

    def _est_comments(self, followers: int) -> float:
        return max(0.0, followers * 0.001)

    def _est_age(self, u: str) -> int:
        s = sum(ord(c) for c in u) + 11
        if re.search(r'\d{4,}', u):
            return (s % 60) + 1
        return (s % 1095) + 30

"""
text_model.py
DistilBERT-based (or keyword-fallback) text classifier.
Classes: normal | spam | scam | promotion
"""
import re
from typing import List


class TextAnalyzer:
    """Classify bio / captions / comments for spam/scam signals."""

    PATTERNS = {
        'spam': [
            r'follow\s*back', r'f4f', r'l4l', r'like\s*4\s*like',
            r'follow\s*for\s*follow', r'gain\s*followers', r'follow\s*train',
            r'shoutout', r's4s', r'team\s*follow', r'i\s*follow\s*back',
        ],
        'scam': [
            r'dm\s*for\s*free', r'free\s*iphone', r'gift\s*card',
            r'you\s*won', r'claim\s*your', r'send\s*\$',
            r'double\s*your', r'guaranteed\s*returns', r'investment\s*opp',
        ],
        'promotion': [
            r'crypto', r'bitcoin', r'ethereum', r'nft', r'forex',
            r'trading\s*signal', r'passive\s*income', r'financial\s*freedom',
            r'dm\s*for\s*promo', r'link\s*in\s*bio', r'buy\s*now',
            r'limited\s*offer', r'discount\s*code',
        ],
    }

    def __init__(self):
        self._ready = True
        # Optional: load fine-tuned DistilBERT here
        # from transformers import pipeline
        # self._clf = pipeline("text-classification", model="path/to/model")
        print("[TextAnalyzer] Keyword-based mode active (fine-tune DistilBERT for higher accuracy).")

    # ── public API ─────────────────────────────────────────────
    def analyze_bio(self, bio: str) -> dict:
        return self._classify(bio or '')

    def analyze_bulk(self, texts: List[str]) -> dict:
        results = [self._classify(t) for t in texts if t]
        if not results:
            return {'avg_fake_prob': 0.05, 'dominant_class': 'normal', 'spam_ratio': 0.0}
        probs    = [r['probability']  for r in results]
        classes  = [r['class']        for r in results]
        spam_cnt = sum(1 for c in classes if c != 'normal')
        return {
            'avg_fake_prob':   sum(probs) / len(probs),
            'dominant_class':  max(set(classes), key=classes.count),
            'spam_ratio':      spam_cnt / len(classes),
        }

    def is_ready(self) -> bool:
        return self._ready

    # ── private ────────────────────────────────────────────────
    def _classify(self, text: str) -> dict:
        low    = text.lower()
        scores = {cat: 0 for cat in self.PATTERNS}
        sigs   = []

        for cat, pats in self.PATTERNS.items():
            for p in pats:
                if re.search(p, low):
                    scores[cat] += 1
                    sigs.append(f"{cat}: '{p}' matched")

        total = sum(scores.values())
        if total == 0:
            return {'class': 'normal', 'probability': 0.05, 'signals': []}

        dominant = max(scores, key=scores.get)
        prob     = min(0.96, 0.28 + total * 0.16)

        # extra signals
        if len(text) < 8:
            prob += 0.04
        if sum(1 for c in text if ord(c) > 0x1F300) > 10:
            prob += 0.04

        return {
            'class':       dominant,
            'probability': round(min(0.98, prob), 3),
            'signals':     sigs[:5],
        }

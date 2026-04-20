"""
train_llm.py — SocialShield AI
================================
Fine-tunes DistilBERT for bio/caption/comment classification.
Classes: normal | spam | scam | promotion

Usage
-----
# Synthetic data (built-in, no dataset needed):
python training/train_llm.py

# Real labelled CSV (columns: text, label):
python training/train_llm.py --data data/text_labels.csv --epochs 3

Requirements
------------
pip install torch transformers scikit-learn
"""
import argparse
import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd

SAVE_DIR = Path(__file__).parent / "saved_models" / "distilbert"
SAVE_DIR.mkdir(parents=True, exist_ok=True)

LABEL_MAP = {'normal': 0, 'spam': 1, 'scam': 2, 'promotion': 3}
ID2LABEL  = {v: k for k, v in LABEL_MAP.items()}

# ── Synthetic training sentences ──────────────────────────────
EXAMPLES = {
    'normal': [
        "Living life one photo at a time 📸",
        "Coffee enthusiast · travel lover · dog mum 🐕",
        "Just sharing my world",
        "NYC-based photographer",
        "Software engineer & book lover 📚",
        "Adventure seeker | nature lover 🌿",
        "Foodie exploring the world 🍜",
        "Musician · producer · just sharing my journey 🎵",
        "Minimalist living · sustainability",
        "Sharing moments with beautiful people ❤️",
    ],
    'spam': [
        "Follow for follow! I always follow back! 🔄",
        "F4F L4L like all my pics I'll do same",
        "Follow train going on now! Join us for followers!",
        "Get 1000 FREE followers! Follow and like!",
        "Follow back guaranteed! Building community together",
        "S4S? Follow me, I follow you back instantly!",
        "Like my latest post and I'll like yours ❤️",
        "Follow4Follow team! Growing together 📈",
        "Follow all who follow me! Let's grow!",
        "Instant follow back! Just follow me!",
    ],
    'scam': [
        "FREE iPhone 15! DM to claim! Limited time!",
        "Your account selected! Verify to get $500 gift card",
        "Send $50 get $500 back! 100 % guaranteed! DM NOW",
        "URGENT: You have been selected for a giveaway!",
        "Turn $100 into $10,000 in 7 days! DM now",
        "FREE money! No catch! DM PayPal for instant payment",
        "Win an Apple Watch! Follow and comment DONE",
        "Earn $500/day from home! No experience needed!",
        "I made $50 k last month trading! Let me show you",
        "Click link bio to receive your prize 🎁",
    ],
    'promotion': [
        "🚀 Bitcoin mooning! DM for trading signals! Profit guaranteed",
        "NFT project launching! DM for whitelist! 10x potential 💎",
        "Forex signals | 90 % accuracy | DM for pricing",
        "Crypto group | Daily signals | Limited spots",
        "Ethereum trading bot | Passive income | DM for access",
        "Link in bio for exclusive 50 % discount",
        "Buy my preset pack! Link bio discount for first 100",
        "DM for promo packages! Grow your account fast",
        "Sponsored | Use code PROMO for 20 % off",
        "Selling IG accounts 10k+ followers! DM prices",
    ],
}


def generate_synthetic(n_per_class: int = 400):
    rows = []
    for label, examples in EXAMPLES.items():
        lid = LABEL_MAP[label]
        for ex in examples:
            rows.append({'text': ex, 'label': lid})
        for _ in range(n_per_class - len(examples)):
            rows.append({'text': np.random.choice(examples), 'label': lid})
    df = pd.DataFrame(rows).sample(frac=1, random_state=42).reset_index(drop=True)
    return df


def train(texts_tr, labels_tr, texts_va, labels_va, epochs: int, batch: int):
    try:
        import torch
        from torch.utils.data import Dataset, DataLoader
        from transformers import (DistilBertTokenizerFast,
                                   DistilBertForSequenceClassification,
                                   AdamW, get_linear_schedule_with_warmup)
        from sklearn.metrics import accuracy_score, classification_report
    except ImportError:
        print("[ERROR] Install PyTorch + Transformers:  pip install torch transformers")
        sys.exit(1)

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"[LLM] Device: {device}")

    tok   = DistilBertTokenizerFast.from_pretrained('distilbert-base-uncased')
    model = DistilBertForSequenceClassification.from_pretrained(
        'distilbert-base-uncased',
        num_labels=len(LABEL_MAP),
        id2label=ID2LABEL, label2id=LABEL_MAP,
    ).to(device)

    class TextDS(Dataset):
        def __init__(self, texts, labels):
            enc = tok(texts, truncation=True, padding='max_length',
                      max_length=128, return_tensors='pt')
            self.ids   = enc['input_ids']
            self.mask  = enc['attention_mask']
            self.labs  = torch.tensor(labels, dtype=torch.long)
        def __len__(self):  return len(self.labs)
        def __getitem__(self, i):
            return {'input_ids': self.ids[i], 'attention_mask': self.mask[i], 'labels': self.labs[i]}

    tr_dl = DataLoader(TextDS(texts_tr, labels_tr), batch_size=batch, shuffle=True)
    va_dl = DataLoader(TextDS(texts_va, labels_va), batch_size=batch)

    total   = len(tr_dl) * epochs
    opt     = AdamW(model.parameters(), lr=2e-5, weight_decay=0.01)
    sched   = get_linear_schedule_with_warmup(opt, total//10, total)
    best_acc = 0

    for ep in range(epochs):
        model.train()
        tr_loss = 0
        for batch_data in tr_dl:
            opt.zero_grad()
            out  = model(**{k: v.to(device) for k, v in batch_data.items()})
            loss = out.loss
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step(); sched.step()
            tr_loss += loss.item()

        model.eval()
        preds, golds = [], []
        with torch.no_grad():
            for bd in va_dl:
                logits = model(input_ids=bd['input_ids'].to(device),
                               attention_mask=bd['attention_mask'].to(device)).logits
                preds.extend(logits.argmax(-1).cpu().tolist())
                golds.extend(bd['labels'].tolist())

        acc = accuracy_score(golds, preds)
        print(f"[LLM] Epoch {ep+1}/{epochs}  loss={tr_loss/len(tr_dl):.4f}  val_acc={acc:.4f}")

        if acc > best_acc:
            best_acc = acc
            model.save_pretrained(SAVE_DIR)
            tok.save_pretrained(SAVE_DIR)
            print(f"  ✅  New best model saved (acc={acc:.4f})")

    print(f"\n[LLM] Final report:\n{classification_report(golds, preds, target_names=list(LABEL_MAP))}")
    return best_acc


def main():
    ap = argparse.ArgumentParser(description="SocialShield LLM Fine-Tuning")
    ap.add_argument('--data',       type=str, default=None)
    ap.add_argument('--epochs',     type=int, default=3)
    ap.add_argument('--batch_size', type=int, default=16)
    args = ap.parse_args()

    print("=" * 55)
    print("  SocialShield AI — DistilBERT Fine-Tuning")
    print("=" * 55)

    if args.data and os.path.exists(args.data):
        df = pd.read_csv(args.data)
        if 'label' in df.columns and df['label'].dtype == object:
            df['label'] = df['label'].map(LABEL_MAP).fillna(0).astype(int)
    else:
        print("[DATA] No dataset found — using synthetic examples.")
        df = generate_synthetic()

    from sklearn.model_selection import train_test_split
    X_tr, X_va, y_tr, y_va = train_test_split(
        df['text'].tolist(), df['label'].tolist(),
        test_size=0.20, random_state=42, stratify=df['label']
    )

    best = train(X_tr, y_tr, X_va, y_va, args.epochs, args.batch_size)

    meta = {'best_accuracy': best, 'label_map': LABEL_MAP, 'save_dir': str(SAVE_DIR)}
    with open(SAVE_DIR / "meta.json", 'w') as fh:
        json.dump(meta, fh, indent=2)

    print(f"\n[LLM] Model saved → {SAVE_DIR}")
    print("[LLM] Done ✅")


if __name__ == "__main__":
    main()

"""
train_models.py — SocialShield AI
==================================
Trains Random Forest, XGBoost, and MLP Neural Network.

Usage
-----
# With Kaggle dataset (recommended):
python training/train_models.py --dataset data/fake_instagram.csv

# With auto-generated synthetic data (for testing):
python training/train_models.py --synthetic

# Train on synthetic data for N epochs (Neural Network):
python training/train_models.py --synthetic --epochs 80

Kaggle dataset
--------------
Download from:
  https://www.kaggle.com/datasets/free4ever1/instagram-fake-spammer-genuine-accounts
Place the CSV inside:  ml-service/data/
"""
import argparse
import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import joblib

from sklearn.ensemble        import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing   import StandardScaler
from sklearn.pipeline        import Pipeline
from sklearn.metrics         import (accuracy_score, precision_score,
                                      recall_score, f1_score,
                                      roc_auc_score, classification_report)

try:
    import xgboost as xgb
    XGB_OK = True
except ImportError:
    XGB_OK = False
    print("[WARN] xgboost not installed — skipping XGBoost.")

SAVE_DIR = Path(__file__).parent / "saved_models"
SAVE_DIR.mkdir(parents=True, exist_ok=True)


# ── 1. Data ────────────────────────────────────────────────────

def load_kaggle(path: str):
    df = pd.read_csv(path)
    print(f"[DATA] Loaded {len(df)} rows | columns: {list(df.columns)}")

    renames = {
        'profile pic':             'has_profile_pic',
        'nums/length username':    'username_num_ratio',
        'fullname words':          'fullname_words',
        'nums/length fullname':    'fullname_num_ratio',
        'name==username':          'name_same_username',
        'description length':      'bio_length',
        'external URL':            'has_external_url',
        'private':                 'is_private',
        '#posts':                  'posts_count',
        '#followers':              'followers',
        '#follows':                'following',
        'fake':                    'label',
    }
    df = df.rename(columns={k: v for k, v in renames.items() if k in df.columns})
    return _engineer(df)


def make_synthetic(n: int = 5000):
    np.random.seed(42)
    rows = []
    for _ in range(n // 2):        # fake
        f_cnt = np.random.randint(0, 500)
        rows.append({
            'has_profile_pic':    np.random.choice([0, 1], p=[0.42, 0.58]),
            'username_num_ratio': np.random.beta(4, 2),
            'fullname_words':     np.random.randint(0, 3),
            'fullname_num_ratio': np.random.beta(3, 2),
            'name_same_username': np.random.choice([0, 1], p=[0.28, 0.72]),
            'bio_length':         np.random.choice([0, 10, 50, 130], p=[0.32, 0.28, 0.28, 0.12]),
            'has_external_url':   np.random.choice([0, 1], p=[0.38, 0.62]),
            'is_private':         np.random.choice([0, 1], p=[0.72, 0.28]),
            'posts_count':        np.random.choice([0, 1, 3], p=[0.42, 0.30, 0.28]),
            'followers':          f_cnt,
            'following':          np.random.randint(1000, 7000),
            'label':              1,
        })
    for _ in range(n - n // 2):    # real
        fol = int(np.random.lognormal(5, 2)) + 10
        rows.append({
            'has_profile_pic':    1,
            'username_num_ratio': np.random.beta(1, 5),
            'fullname_words':     np.random.randint(1, 4),
            'fullname_num_ratio': np.random.beta(1, 5),
            'name_same_username': np.random.choice([0, 1], p=[0.82, 0.18]),
            'bio_length':         np.random.randint(20, 150),
            'has_external_url':   np.random.choice([0, 1], p=[0.48, 0.52]),
            'is_private':         np.random.choice([0, 1], p=[0.42, 0.58]),
            'posts_count':        np.random.randint(10, 500),
            'followers':          fol,
            'following':          max(1, int(fol * np.random.uniform(0.4, 2.0))),
            'label':              0,
        })
    df = pd.DataFrame(rows).sample(frac=1, random_state=42).reset_index(drop=True)
    return _engineer(df)


def _engineer(df: pd.DataFrame):
    df['ratio']           = df['followers'] / (df['following'] + 1)
    df['posts_per_f']     = df['posts_count'] / (df['followers'] + 1)
    df['log_followers']   = np.log1p(df['followers'])
    df['log_following']   = np.log1p(df['following'])
    df['no_posts']        = (df['posts_count'] == 0).astype(int)
    df['no_followers']    = (df['followers']   == 0).astype(int)
    df['mass_following']  = ((df['following'] > 1000) & (df['followers'] < 100)).astype(int)
    df['high_ratio']      = (df['ratio'] > 10).astype(int)
    df['low_ratio']       = (df['ratio'] < 0.1).astype(int)

    feat_cols = [c for c in df.columns if c != 'label']
    X = df[feat_cols].fillna(0).values
    y = df['label'].values
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)
    print(f"[DATA] Train: {len(X_tr)}  Test: {len(X_te)}  "
          f"Fake: {y.sum()}  Real: {(y==0).sum()}")
    return X_tr, X_te, y_tr, y_te, feat_cols


# ── 2. Train helpers ───────────────────────────────────────────

def _metrics(y_true, y_pred, y_prob, name):
    m = {
        'accuracy':  round(accuracy_score( y_true, y_pred) * 100, 2),
        'precision': round(precision_score(y_true, y_pred) * 100, 2),
        'recall':    round(recall_score(   y_true, y_pred) * 100, 2),
        'f1':        round(f1_score(       y_true, y_pred) * 100, 2),
        'auc':       round(roc_auc_score(  y_true, y_prob) * 100, 2),
    }
    print(f"\n── {name} ──────────────────────────────")
    for k, v in m.items():
        print(f"  {k:12s}: {v:.2f} %")
    print(classification_report(y_true, y_pred, target_names=['Real','Fake']))
    return m


def train_rf(X_tr, y_tr, X_te, y_te):
    print("\n[RF] Training Random Forest …")
    pipe = Pipeline([
        ('sc',  StandardScaler()),
        ('clf', RandomForestClassifier(n_estimators=200, max_depth=12,
                                       class_weight='balanced', random_state=42, n_jobs=-1)),
    ])
    pipe.fit(X_tr, y_tr)
    m = _metrics(y_te, pipe.predict(X_te), pipe.predict_proba(X_te)[:,1], "Random Forest")
    joblib.dump({'model': pipe, 'type': 'random_forest'}, SAVE_DIR / "feature_model.pkl")
    print(f"[RF] Saved → {SAVE_DIR}/feature_model.pkl")
    return m


def train_xgb(X_tr, y_tr, X_te, y_te):
    if not XGB_OK:
        return {}
    print("\n[XGB] Training XGBoost …")
    sc = StandardScaler()
    Xt = sc.fit_transform(X_tr)
    Xe = sc.transform(X_te)
    model = xgb.XGBClassifier(
        n_estimators=300, max_depth=6, learning_rate=0.05,
        subsample=0.8, colsample_bytree=0.8,
        scale_pos_weight=sum(y_tr==0)/max(1,sum(y_tr==1)),
        eval_metric='logloss', random_state=42, n_jobs=-1,
        verbosity=0,
    )
    model.fit(Xt, y_tr, eval_set=[(Xe, y_te)], verbose=False)
    m = _metrics(y_te, model.predict(Xe), model.predict_proba(Xe)[:,1], "XGBoost")
    joblib.dump({'model': model, 'scaler': sc, 'type': 'xgboost'}, SAVE_DIR / "xgboost.pkl")
    print(f"[XGB] Saved → {SAVE_DIR}/xgboost.pkl")
    return m


# ── 3. Main ────────────────────────────────────────────────────

def main():
    ap = argparse.ArgumentParser(description="SocialShield AI — Train Models")
    ap.add_argument('--dataset',   type=str,  default=None,  help='Path to Kaggle CSV')
    ap.add_argument('--synthetic', action='store_true',       help='Use synthetic data')
    ap.add_argument('--epochs',    type=int,  default=60,     help='NN epochs (unused here)')
    args = ap.parse_args()

    print("=" * 55)
    print("  SocialShield AI — Model Training Pipeline v2.0")
    print("=" * 55)

    if args.dataset and os.path.exists(args.dataset):
        data = load_kaggle(args.dataset)
    else:
        if not args.synthetic:
            print("[INFO] No dataset path provided — using synthetic data.")
            print("[INFO] For production: download dataset and use --dataset flag.")
        data = make_synthetic()

    X_tr, X_te, y_tr, y_te, feat_cols = data

    rf_m  = train_rf( X_tr, y_tr, X_te, y_te)
    xgb_m = train_xgb(X_tr, y_tr, X_te, y_te)

    meta = {
        'random_forest': rf_m,
        'xgboost':       xgb_m,
        'feature_cols':  list(feat_cols),
        'version':       '2.0.0',
    }
    with open(SAVE_DIR / "training_meta.json", 'w') as fh:
        json.dump(meta, fh, indent=2, default=str)

    print(f"\n{'='*55}")
    print("  TRAINING COMPLETE")
    print(f"  Models saved in: {SAVE_DIR}")
    print(f"{'='*55}")


if __name__ == "__main__":
    main()

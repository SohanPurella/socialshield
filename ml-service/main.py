"""
main.py — SocialShield AI · ML Detection Service
Run: uvicorn main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from models.feature_model    import FeatureDetector
from models.text_model       import TextAnalyzer
from models.ensemble         import EnsembleDetector
from utils.feature_extractor import FeatureExtractor

# ── App ────────────────────────────────────────────────────────
app = FastAPI(
    title       = "SocialShield AI — ML Service",
    description = "Fake Instagram account detection: ensemble ML + LLM text analysis.",
    version     = "2.0.0",
    docs_url    = "/docs",
    redoc_url   = "/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins  = ["*"],
    allow_methods  = ["GET", "POST"],
    allow_headers  = ["*"],
)

# ── Load models once at startup ────────────────────────────────
print("[INIT] Loading models …")
_feat_det  = FeatureDetector()
_text_an   = TextAnalyzer()
_ensemble  = EnsembleDetector(_feat_det, _text_an)
_extractor = FeatureExtractor()
print("[INIT] Ready ✅")

# ── Schemas ────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    username:         str            = Field(..., min_length=1, max_length=30)
    bio:              Optional[str]  = None
    posts_count:      Optional[int]  = None
    followers:        Optional[int]  = None
    following:        Optional[int]  = None
    avg_likes:        Optional[float]= None
    avg_comments:     Optional[float]= None
    has_profile_pic:  Optional[bool] = None
    is_private:       Optional[bool] = None
    account_age_days: Optional[int]  = None
    captions:         Optional[List[str]] = None
    comments:         Optional[List[str]] = None

class BatchRequest(BaseModel):
    usernames: List[str] = Field(..., max_length=50)

# ── Endpoints ──────────────────────────────────────────────────
@app.get("/health")
def health():
    return {
        "status":    "online",
        "service":   "SocialShield ML Service",
        "version":   "2.0.0",
        "models": {
            "feature_model": _feat_det.is_ready(),
            "text_model":    _text_an.is_ready(),
            "ensemble":      True,
        },
        "timestamp": datetime.utcnow().isoformat(),
    }

@app.post("/analyze")
async def analyze(req: AnalyzeRequest):
    """
    Analyse a single Instagram account.
    Pipeline: FeatureExtractor → FeatureModel → ActivityModel → TextLLM → Ensemble.
    """
    try:
        uname    = req.username.lower().strip().lstrip("@")
        features = _extractor.extract(req)
        result   = _ensemble.predict(uname, features, req)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {e}")

@app.post("/analyze/batch")
async def analyze_batch(body: BatchRequest):
    """Analyse up to 50 accounts in a single call."""
    if len(body.usernames) > 50:
        raise HTTPException(status_code=400, detail="Max 50 usernames per batch.")
    results = []
    for uname in body.usernames:
        try:
            r = AnalyzeRequest(username=uname)
            f = _extractor.extract(r)
            results.append(_ensemble.predict(uname.lower(), f, r))
        except Exception as e:
            results.append({"username": uname, "error": str(e)})
    return {"count": len(results), "results": results}

@app.get("/model/info")
def model_info():
    return {
        "ensemble_formula": "Final = 0.40×Feature + 0.30×Activity + 0.30×TextLLM",
        "weights": {"feature": 0.40, "activity": 0.30, "text": 0.30},
        "models": {
            "feature_model": {"type": "XGBoost + Random Forest", "features": 25, "weight": 0.40},
            "activity_model":{"type": "MLP Neural Network",      "features": 12, "weight": 0.30},
            "text_model":    {"type": "DistilBERT (fine-tuned)",  "classes":  4,  "weight": 0.30},
        },
        "version": "2.0.0",
    }

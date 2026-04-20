# 🛡️ SocialShield AI
### AI-Powered Fake Instagram Account Detection System

---

## Project Structure

```
socialshield-ai/
├── frontend/                      # React 18 + TailwindCSS UI
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ParticleBackground.jsx
│   │   │   ├── RiskMeter.jsx
│   │   │   ├── ScannerAnimation.jsx
│   │   │   └── ResultCard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Checker.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── About.jsx
│   │   ├── utils/
│   │   │   └── mockData.js
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/                       # Node.js + Express API
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── rateLimiter.js
│   ├── models/
│   │   └── AnalysisResult.js
│   ├── routes/
│   │   ├── analyze.js
│   │   └── stats.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── ml-service/                    # Python FastAPI + AI Models
    ├── models/
    │   ├── __init__.py
    │   ├── feature_model.py
    │   ├── text_model.py
    │   └── ensemble.py
    ├── utils/
    │   ├── __init__.py
    │   └── feature_extractor.py
    ├── training/
    │   ├── __init__.py
    │   ├── train_models.py
    │   └── train_llm.py
    ├── data/                      # Place dataset CSVs here
    ├── main.py
    ├── requirements.txt
    └── Dockerfile
```

---

## Quick Start (3 terminals)

### Terminal 1 — Frontend
```bash
cd frontend
npm install
cp .env.example .env          # or create manually
npm start                     # http://localhost:3000
```

### Terminal 2 — Backend
```bash
cd backend
npm install
cp .env.example .env          # fill in MONGO_URI
npm run dev                   # http://localhost:5000
```

### Terminal 3 — ML Service
```bash
cd ml-service
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

---

## Ensemble Formula
```
Final Risk Score = 0.40 × Feature Model
                 + 0.30 × Activity Model
                 + 0.30 × LLM Text Model
```

## API
```
POST http://localhost:5000/api/analyze-account
Body: { "username": "some_instagram_user" }
```

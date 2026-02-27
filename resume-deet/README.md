# 🎯 Resume-to-DEET Instant Registration System
### Hackathon Project #67 – Employment & JobTech Automation

---

## 📁 Project Structure

```
resume-deet/
│
├── backend/                    # Flask API Server
│   ├── app.py                  # Main entry point
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Env vars template
│   │
│   ├── routes/
│   │   ├── resume.py           # /api/resume/upload
│   │   └── profile.py          # /api/profile/submit & /list
│   │
│   ├── utils/
│   │   ├── ocr.py              # Tesseract + pdfplumber extraction
│   │   └── nlp_extractor.py    # spaCy NLP field extraction
│   │
│   └── models/
│       └── deet_profile.py     # Profile schema + validation
│
├── frontend/
│   └── App.jsx                 # React frontend (single file)
│
└── README.md
```

---

## 🚀 Quick Setup

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Set up environment
cp .env.example .env

# Run
python app.py
```

> **Tesseract**: Install from https://github.com/UB-Mannheim/tesseract/wiki  
> Windows: update `TESSERACT_CMD` in `.env`

### Frontend

The `App.jsx` is a single-file React component. Deploy it in:

**Option A — Vite (Recommended)**
```bash
npm create vite@latest frontend -- --template react
cd frontend
cp ../frontend/App.jsx src/App.jsx
npm install
npm run dev
```

**Option B — Claude Artifact** (Demo mode, no backend needed)  
Paste `App.jsx` content directly into Claude as a React artifact.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload PDF/image resume |
| POST | `/api/resume/parse-text` | Parse raw text (testing) |
| POST | `/api/profile/submit` | Submit finalized profile |
| GET | `/api/profile/list` | List all registered profiles |
| GET | `/api/profile/<id>` | Get profile by ID |
| GET | `/api/health` | Health check |

---

## 👥 Team Role Division

| Member | Role | Files |
|--------|------|-------|
| Member 1 | Backend + OCR | `app.py`, `utils/ocr.py`, `routes/resume.py` |
| Member 2 | NLP Extraction | `utils/nlp_extractor.py` |
| Member 3 | Frontend UI | `frontend/App.jsx` |
| Member 4 | Data/Profile/Storage | `models/deet_profile.py`, `routes/profile.py` |

---

## 🏆 Judge Impressors

1. **Live demo** — upload a real resume, show instant extraction
2. **Confidence score** — show the AI's self-assessment
3. **OCR fallback** — demonstrate with scanned image resume
4. **Editable preview** — show user control before submission
5. **Fast** — processing < 3 seconds for text PDFs

---

## 🧪 Test the API

```bash
# Health check
curl http://localhost:5000/api/health

# Upload a resume
curl -X POST http://localhost:5000/api/resume/upload \
  -F "file=@/path/to/resume.pdf"

# Parse raw text
curl -X POST http://localhost:5000/api/resume/parse-text \
  -H "Content-Type: application/json" \
  -d '{"text": "John Doe\njohndoe@email.com\nPython, React, Docker"}'
```

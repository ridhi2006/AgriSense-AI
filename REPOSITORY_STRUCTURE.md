# CropDoctor Repository Structure

## Project Overview
**CropDoctor (AgriSense)** - An AI-powered agricultural solution combining crop disease detection, market prices, weather analysis, and farming recommendations.

---

## Directory Structure

### Root Level Files
```
├── .env                           # Environment variables (DO NOT COMMIT)
├── .gitignore                    # Git ignore rules
├── .github/                      # GitHub configuration
├── package.json                  # Node.js project metadata
├── package-lock.json             # Dependency lock file
├── READINESS_CHECK.py            # Project readiness verification script
├── test_*.py                     # Integration test files
│   ├── test_admin_flow.py
│   ├── test_kyc_flow.py
│   ├── test_login.py
│   └── test_registration.py
└── REPOSITORY_STRUCTURE.md       # This file
```

---

## Main Project Directories

### `/backend` - Python Flask/FastAPI Backend
Core application logic, APIs, and ML models

```
backend/
├── app.py                        # Main Flask application entry point
├── backend_api.py                # API definitions and routes
├── agri_procure_api.py           # Agricultural procurement API
├── agri_procure_models.py        # Procurement data models
├── mandi_server.py               # Mandi (market) server
├── mandi.py                      # Mandi utilities
├── model.py                      # ML model definitions
├── predict.py                    # ML prediction engine
├── train.py                      # Model training script
├── stage_detection.py            # Crop stage detection
├── text_to_video_api.py          # Text-to-video API
├── firebase_key.json             # Firebase credentials (DO NOT COMMIT)
├── requirements.txt              # Python dependencies
├── requirements.py               # Requirements parser
├── agri_procure_requirements.txt # Procurement module dependencies
├── price_alerts.json             # Price alert configuration
├── generate.py                   # Data generation utilities
├── split_dataset.py              # Dataset splitting utilities
├── test_clip.py                  # CLIP model tests
│
├── models/                       # ML Models Directory
│   ├── best_model.pth           # **LARGE FILE - 170MB** (Use Git LFS)
│   └── __pycache__/
│
├── external_services/            # External API integrations
│   ├── groundwater_service.py
│   ├── rainfall_service.py
│   ├── weather_service.py
│   └── __pycache__/
│
├── routes/                       # API route handlers
│   ├── groundwater_analysis.py
│   ├── soil_analysis.py
│   └── __pycache__/
│
├── schemas/                      # Data schemas/validation
│   ├── groundwater.py
│   ├── soil.py
│   └── __pycache__/
│
├── services/                     # Business logic services
│   ├── crop_suitability.py
│   ├── groundwater_intelligence.py
│   ├── soil_intelligence.py
│   └── __pycache__/
│
├── static/                       # Static files (images, CSS, JS)
│
├── templates/                    # HTML templates
│
├── temp/                         # Temporary files (DO NOT COMMIT)
│   ├── audio/
│   ├── images/
│   └── video/
│
├── LTX-Video/                    # Video generation model
│   ├── inference.py
│   ├── LICENSE
│   ├── pyproject.toml
│   ├── README.md
│   ├── configs/
│   ├── docs/
│   ├── env/
│   ├── ltx_video/
│   └── tests/
│
└── __pycache__/                  # Python cache (DO NOT COMMIT)
```

---

### `/frontend` - React/Vue Frontend

```
frontend/
├── index.html
├── package.json
├── firebase-config.js            # Firebase configuration
├── admin_dashboard.html
├── admin_login.html
├── admin_setup.html
├── company_dashboard.html
├── company_login.html
├── company_register.html
├── farmer_dashboard.html
├── farmer_login.html
├── farmer_register.html
│
└── crop-doctor-ai-main/         # Main Frontend App
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── biome.json
    ├── vitest.config.ts
    ├── postcss.config.js
    ├── eslint.config.js
    ├── index.html
    ├── bun.lockb                 # Bun package lock
    ├── components.json
    ├── README.md
    ├── public/                   # Static assets
    ├── src/                      # React/TypeScript source code
    ├── scripts/                  # Build scripts
    └── supabase/                 # Supabase configuration
```

---

### `/ml` - Machine Learning Models and Data

```
ml/
├── train_model.py               # Model training script
├── Crop_recommendation.csv      # Crop recommendation dataset
│
├── model/                       # Trained models directory
│
├── PlantVillage/                # Plant disease dataset
│   ├── Pepper__bell___Bacterial_spot/
│   ├── Pepper__bell___healthy/
│   ├── Potato___Early_blight/
│   ├── Potato___healthy/
│   ├── Potato___Late_blight/
│   ├── Tomato__Target_Spot/
│   ├── Tomato__Tomato_mosaic_virus/
│   ├── Tomato__Tomato_YellowLeaf__Curl_Virus/
│   ├── Tomato_Bacterial_spot/
│   ├── Tomato_Early_blight/
│   ├── Tomato_healthy/
│   ├── Tomato_Late_blight/
│   └── [... more plant disease categories]
│
└── PlantVillage_split/          # Split dataset for training
    ├── train/
    └── val/
```

---

### `/venv` and `/venv312` - Python Virtual Environments
**DO NOT COMMIT** - These are local development environments

---

## Database Files

```
├── agriloop.db                   # SQLite database (DO NOT COMMIT)
└── price_alerts.json             # Price configuration
```

---

## Logs

```
├── backend.log                   # Backend application logs (DO NOT COMMIT)
```

---

## Key Configuration Files

### `.env` (NOT in repository)
```
FIREBASE_API_KEY=...
FIREBASE_AUTH_DOMAIN=...
DATABASE_URL=...
SUPABASE_URL=...
SUPABASE_KEY=...
```

### `.gitignore` - Recommended Entries
```
# Virtual Environments
venv/
venv312/
env/
ENV/

# Python
__pycache__/
*.py[cod]
*.egg-info/
*.egg
.Python

# Node/Frontend
node_modules/
dist/
build/
.next/
out/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Database
*.db
*.sqlite
*.sqlite3

# Logs
*.log
logs/

# ML Model Files (use Git LFS)
*.pth
*.onnx
*.pb
*.h5
*.model

# Large Data Files
*.zip
*.tar.gz
*.7z

# Temporary
temp/
tmp/
*.tmp
```

---

## Technology Stack

### Backend
- **Framework**: Flask/FastAPI (Python)
- **Database**: SQLite (agriloop.db)
- **Authentication**: Firebase
- **External APIs**: Weather, Groundwater, Rainfall services
- **ML**: PyTorch, CLIP, LTX-Video

### Frontend
- **Framework**: React/Vue with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase
- **Package Managers**: npm, Bun

### Machine Learning
- **Framework**: PyTorch
- **Dataset**: PlantVillage (10,000+ images)
- **Models**: Disease detection, Crop recommendation

---

## Important Notes for GitHub Push

### ⚠️ Files That Need Git LFS (Large File Storage)

1. **`backend/models/best_model.pth`** (170.19 MB) - EXCEEDS 100MB LIMIT
   - Status: Currently in git history
   - Action: Setup Git LFS or remove from repo

2. **Other potential large files to monitor**:
   - `ml/model/*.pth` files
   - `*.zip` archives of datasets

### Steps to Fix and Push

1. **Remove large files from git history** (if using Git LFS is not preferred):
   ```bash
   # Option A: Use BFG to remove from history
   bfg --delete-files best_model.pth
   git reflog expire --expire=now --all
   git gc --prune=now --aggressive
   ```

2. **Setup Git LFS** (Recommended):
   ```bash
   git lfs install
   git lfs track "*.pth"
   git add .gitattributes
   git commit -m "Setup Git LFS for model files"
   ```

3. **Remove Virtual Environments**:
   ```bash
   git rm -r --cached venv/ venv312/
   ```

4. **Clean git**:
   ```bash
   git gc --aggressive
   git repack -Ad
   ```

5. **Push to GitHub**:
   ```bash
   git push -u origin main --force  # Only if cleaning history
   ```

---

## File Size Analysis

| Item | Size | Status |
|------|------|--------|
| `backend/models/best_model.pth` | 170.19 MB | ❌ EXCEEDS LIMIT |
| venv/ | ~2-3 GB | ⚠️ Should not be tracked |
| venv312/ | ~2-3 GB | ⚠️ Should not be tracked |
| `ml/PlantVillage/` | ~500 MB | ⚠️ Consider Git LFS |
| Frontend build | Variable | ⚠️ Should not be tracked |

---

## Recommended .gitattributes for Git LFS

Add to `.gitattributes`:
```
*.pth filter=lfs diff=lfs merge=lfs -text
*.onnx filter=lfs diff=lfs merge=lfs -text
*.pb filter=lfs diff=lfs merge=lfs -text
*.h5 filter=lfs diff=lfs merge=lfs -text
*.model filter=lfs diff=lfs merge=lfs -text
*.zip filter=lfs diff=lfs merge=lfs -text
*.tar.gz filter=lfs diff=lfs merge=lfs -text
ml/PlantVillage/** filter=lfs diff=lfs merge=lfs -text
```

---

## Setup Instructions for Developers

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/Scripts/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend Setup
```bash
cd frontend/crop-doctor-ai-main
npm install
npm run dev
```

### ML Model Setup
```bash
cd ml
pip install -r ../backend/requirements.txt
python train_model.py
```

---

## Next Steps
1. ✅ Identify large files → DONE
2. ⏳ Remove/Setup Git LFS → IN PROGRESS
3. ⏳ Clean git history
4. ⏳ Update .gitignore
5. ⏳ Final push to GitHub

---

**Last Updated**: February 22, 2026
**Repository**: https://github.com/ridhi2006/AgriSense.git

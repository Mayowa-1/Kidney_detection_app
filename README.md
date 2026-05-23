# Kidney Disease Predictor

A full-stack web application that predicts the likelihood of Chronic Kidney Disease (CKD) based on patient symptoms and laboratory values. It uses a trained ensemble ML model (Random Forest + SVM + XGBoost via soft voting) to produce a CKD probability score, then provides risk categorization and health recommendations.

## Tech Stack

- **Backend:** Python, Flask, SQLAlchemy, Flask-JWT-Extended, Marshmallow
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, react-hook-form + Zod
- **ML:** scikit-learn, XGBoost, pandas, joblib
- **Database:** PostgreSQL 16
- **Cache:** Redis 7
- **Containerization:** Docker + Docker Compose

---

## Running Locally

### Option A: Docker (easiest)

No Python or Node setup needed — just Docker.

```bash
# 1. Clone the repo
git clone <repo-url>
cd "KIDNEY DISEASE PREDICTOR"

# 2. Create the .env file from the template
cp .env.docker.example .env
# Edit .env and set real values for SECRET_KEY, JWT_SECRET_KEY, POSTGRES_PASSWORD

# 3. Start the backend, PostgreSQL, and Redis
docker compose up --build
# Backend runs at http://localhost:5001

# 4. In a separate terminal, start the frontend
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173
```

### Option B: Without Docker (manual setup)

**Prerequisites:** Python 3.9+, Node.js 18+, PostgreSQL running locally, Redis running locally.

```bash
# 1. Clone the repo
git clone <repo-url>
cd "KIDNEY DISEASE PREDICTOR"

# 2. Set up the backend
python -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt

# 3. Create backend .env
cp backend/.env.example backend/.env
# Edit backend/.env — update DATABASE_URL if your local Postgres credentials differ

# 4. Create the database
createdb kidney_app              # Or via psql: CREATE DATABASE kidney_app;

# 5. Initialize the database tables
cd backend
python -c "from app import create_app; from app.extensions import db; app = create_app(); app.app_context().push(); db.create_all()"
cd ..

# 6. Start the backend
python backend/run.py
# Backend runs at http://localhost:5000

# 7. In a separate terminal, start the frontend
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173
```

---

## Retrain the ML Model (optional)

The trained model artifact (`ml/artifacts/kidney_model_pipeline.pkl`) is already included in the repo. Only run this if you want to retrain from scratch:

```bash
source .venv/bin/activate
pip install -r ml/requirements.txt
python ml/src/train_model.py
```

---

## Running Tests

```bash
# Backend tests
source .venv/bin/activate
pip install -r backend/requirements-dev.txt
pytest backend/tests/
```

---

## Environment Variables

See `backend/.env.example` for backend configuration and `.env.docker.example` for Docker Compose configuration. Key variables:

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Flask secret key (min 32 characters) |
| `JWT_SECRET_KEY` | JWT signing key (min 32 characters) |
| `DATABASE_URL` | PostgreSQL connection string |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `MODEL_PATH` | Path to the trained model `.pkl` file |

---

## Project Structure

```
├── backend/          # Flask API server
├── frontend/         # React SPA (Vite + TypeScript)
├── ml/               # ML training pipeline and artifacts
├── docker-compose.yml
└── README.md
```

---

## Disclaimer

This application is for educational and screening support only. It is not a medical diagnosis and should not replace consultation with a qualified healthcare professional.

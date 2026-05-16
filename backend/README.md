# Kidney Disease Prediction Backend

Flask REST API scaffold for the kidney disease prediction web app.

## Current Features

- App factory pattern with `create_app`
- Development, testing, and production config classes
- SQLAlchemy setup for PostgreSQL
- Flask-Migrate setup
- Flask-JWT-Extended setup
- Flask-Bcrypt setup
- Flask-CORS setup
- `/api/health` route
- `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`
- `/api/predict` authenticated ML prediction route
- `/api/predictions` prediction history route
- `/api/predictions/<id>` prediction detail route
- `/api/predictions/<id>/pdf` PDF report route
- Model artifact path configuration

## Setup

From the project root:

```bash
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
```

Update `backend/.env` with local secrets and database details.

## Run

```bash
cd backend
../.venv/bin/flask --app run run --debug
```

The API should be available at:

```text
http://localhost:5001/api/health
```

## Database

The default development database URL expects PostgreSQL:

```text
postgresql+psycopg://kidney_user:kidney_password@localhost:5433/kidney_app
```

Migrations will be initialized after the database models are added in Step 3.

## Tests

```bash
.venv/bin/pip install -r backend/requirements-dev.txt
PYTHONPATH=backend .venv/bin/python -m pytest backend/tests
```

## Model Artifacts

By default, the backend points to the trained artifacts in:

```text
../ml/artifacts/
```

These are used later by the prediction service.

## Docker

The project root includes Docker support for Flask, PostgreSQL, and Redis:

```bash
cp .env.docker.example .env
docker compose up --build
```

See [DOCKER.md](../DOCKER.md) for database initialization and stack commands.

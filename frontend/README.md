# Kidney Disease Prediction Frontend

React/Vite/Tailwind frontend for the kidney disease prediction app.

## Setup

```bash
cd frontend
npm install
cp .env.example .env
```

## Run

```bash
npm run dev
```

The app runs at:

```text
http://localhost:5173
```

## Current Features

- React Router
- Protected dashboard route
- Login page
- Register page
- Dashboard welcome card
- Recent predictions summary
- Health tips section
- FAQs accordion
- Basic app navigation
- Multi-step evaluation form
- Prediction results page with Recharts gauge
- PDF report download action
- React Hook Form + Zod validation
- Axios client for Flask API
- JWT storage in `localStorage`

The backend currently returns JWTs in JSON, so this first frontend version stores them in `localStorage`. A later production hardening step can move auth to httpOnly cookies.

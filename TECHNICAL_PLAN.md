# Kidney Disease Prediction Web App - Technical Plan

## 1. Product Goal

Build a web application that helps users estimate chronic kidney disease risk using symptoms, medical history, and laboratory values. The system must not be presented as a diagnosis tool. It should provide a risk prediction, contributing factors, health guidance, saved history, and downloadable PDF reports.

## 2. Core Workflow

1. User registers or logs in.
2. User lands on dashboard.
3. User starts a kidney evaluation.
4. User enters symptoms and medical history.
5. User enters laboratory test values.
6. Backend validates and preprocesses input.
7. ML model predicts CKD probability.
8. Probability is mapped to Low, Medium, or High risk.
9. Result page displays risk level, contributing factors, and recommendations.
10. Prediction is saved to the user's history.
11. User can view previous predictions and download PDF reports.

## 3. Recommended Technology Stack

### Frontend

- React with Vite
- TypeScript
- TailwindCSS
- React Router
- React Hook Form
- Zod for validation
- Axios for API calls
- TanStack Query for server state
- Recharts for charts and risk gauge

### Backend

- Python
- Flask
- Flask-SQLAlchemy
- Flask-Migrate
- PostgreSQL
- Flask-JWT-Extended
- Flask-Bcrypt
- Flask-CORS
- Marshmallow or Pydantic for request validation
- ReportLab for PDF generation
- Joblib for loading the trained ML pipeline

### Machine Learning

- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Joblib

### Deployment

- Docker
- Docker Compose for local backend, PostgreSQL, and Redis
- Render for Flask backend and PostgreSQL
- Vercel for React frontend

## 4. High-Level Architecture

```text
React Frontend
    |
    | HTTPS JSON API
    v
Flask REST API
    |
    | SQLAlchemy ORM
    v
PostgreSQL Database

Flask API
    |
    | joblib.load()
    v
Saved ML Pipeline
```

## 5. Frontend Pages

### Public Pages

#### Register Page

Route: `/register`

Purpose:

- Create a new user account.

Fields:

- Full name
- Email
- Password
- Confirm password

Validation:

- Full name is required.
- Email must be valid.
- Password must be at least 8 characters.
- Confirm password must match password.

#### Login Page

Route: `/login`

Purpose:

- Authenticate existing users.

Fields:

- Email
- Password

Validation:

- Email is required and must be valid.
- Password is required.

### Protected Pages

#### Dashboard Page

Route: `/dashboard`

Purpose:

- Main user landing page after login.

Components:

- Welcome section with user's name
- Start Evaluation button
- Recent predictions table
- Health tips
- FAQs accordion
- Profile and logout controls

#### Evaluation Form Page

Route: `/evaluate`

Purpose:

- Multi-step form for symptoms and lab values.

Steps:

1. Symptoms and medical history
2. Laboratory test values
3. Review and submit

#### Prediction Result Page

Route: `/results/:predictionId`

Purpose:

- Display the prediction result after evaluation.

Components:

- Risk level badge
- Probability score
- Radial gauge
- Contributing factors
- Recommendation
- Download PDF button
- View History button
- Retake Evaluation button

#### Prediction History Page

Route: `/history`

Purpose:

- Show all previous predictions for the logged-in user.

Components:

- Filter by risk level
- Sort by date
- Table of predictions
- View details button
- Download PDF button

#### Prediction Detail Page

Route: `/history/:predictionId`

Purpose:

- Show complete details for one saved prediction.

#### Profile Page

Route: `/profile`

Purpose:

- Display and update basic user profile information.

Optional fields:

- Full name
- Email
- Age
- Gender

## 6. Backend API Routes

Base URL: `/api`

### Health

#### GET `/api/health`

Purpose:

- Confirm the backend is running.

Response:

```json
{
  "status": "ok",
  "message": "Kidney prediction API is running"
}
```

### Auth

#### POST `/api/auth/register`

Purpose:

- Create a new user account.

Request:

```json
{
  "full_name": "Jane Doe",
  "email": "jane@example.com",
  "password": "password123",
  "confirm_password": "password123"
}
```

Response:

```json
{
  "message": "Registration successful",
  "user": {
    "id": 1,
    "full_name": "Jane Doe",
    "email": "jane@example.com"
  },
  "access_token": "jwt-token"
}
```

#### POST `/api/auth/login`

Purpose:

- Authenticate user and return token.

Request:

```json
{
  "email": "jane@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "full_name": "Jane Doe",
    "email": "jane@example.com"
  },
  "access_token": "jwt-token"
}
```

#### GET `/api/auth/me`

Purpose:

- Return the logged-in user's profile.

Auth:

- Required.

#### POST `/api/auth/logout`

Purpose:

- Optional route for token cleanup if using cookies or token blocklist.

Auth:

- Required.

### Predictions

#### POST `/api/predict`

Purpose:

- Accept symptoms and lab values, run prediction, save result, and return prediction details.

Auth:

- Required.

Request:

```json
{
  "symptoms": {
    "diabetes_mellitus": true,
    "hypertension": true,
    "loss_of_appetite": false,
    "nausea_vomiting": false,
    "body_swelling": true,
    "sudden_weight_changes": false,
    "urine_changes": true,
    "fatigue_weakness": true,
    "frequent_urination": true
  },
  "lab_values": {
    "serum_creatinine": 2.1,
    "blood_urea": 65,
    "albumin": 3,
    "hemoglobin": 10.5,
    "potassium": 5.1,
    "blood_glucose": 180,
    "red_blood_cells": "abnormal",
    "pus_cells": "normal"
  }
}
```

Response:

```json
{
  "prediction_id": 12,
  "risk_category": "High",
  "ckd_probability": 0.86,
  "model_prediction": "CKD",
  "contributing_factors": [
    "High serum creatinine",
    "Elevated blood urea",
    "Hypertension reported",
    "Low hemoglobin"
  ],
  "recommendation": "High risk detected. Please consult a nephrologist for professional medical evaluation and additional laboratory testing.",
  "created_at": "2026-05-12T14:30:00Z"
}
```

#### GET `/api/predictions`

Purpose:

- List all predictions for the logged-in user.

Auth:

- Required.

Query params:

- `risk=Low|Medium|High`
- `page=1`
- `limit=10`

#### GET `/api/predictions/:id`

Purpose:

- Get one prediction by ID.

Auth:

- Required.

Security:

- User can only access their own predictions.

#### GET `/api/predictions/:id/pdf`

Purpose:

- Generate and return a PDF report.

Auth:

- Required.

PDF should include:

- App name
- Patient/user name
- Date
- Symptoms
- Lab values
- Risk category
- CKD probability
- Contributing factors
- Recommendation
- Medical disclaimer

### Health Tips

#### GET `/api/health-tips`

Purpose:

- Return static or database-backed health tips.

Response:

```json
{
  "tips": [
    {
      "title": "Stay hydrated",
      "body": "Drink adequate water unless a clinician has advised fluid restriction."
    }
  ]
}
```

### FAQs

#### GET `/api/faqs`

Purpose:

- Return frequently asked questions.

## 7. Database Tables

### users

Stores registered user accounts.

Columns:

- `id`: integer primary key
- `full_name`: string, required
- `email`: string, required, unique, indexed
- `password_hash`: string, required
- `age`: integer, optional
- `gender`: string, optional
- `created_at`: datetime
- `updated_at`: datetime

Relationships:

- One user has many predictions.

### predictions

Stores each ML prediction result.

Columns:

- `id`: integer primary key
- `user_id`: foreign key to users.id, required
- `risk_category`: string, required
- `ckd_probability`: float, required
- `model_prediction`: string, required
- `contributing_factors`: JSON, required
- `recommendation`: text, required
- `created_at`: datetime
- `updated_at`: datetime

Relationships:

- One prediction belongs to one user.
- One prediction has one symptom entry.
- One prediction has one lab result.

### symptom_entries

Stores symptoms and medical history submitted during evaluation.

Columns:

- `id`: integer primary key
- `prediction_id`: foreign key to predictions.id, required
- `diabetes_mellitus`: boolean, required
- `hypertension`: boolean, required
- `loss_of_appetite`: boolean, required
- `nausea_vomiting`: boolean, required
- `body_swelling`: boolean, required
- `sudden_weight_changes`: boolean, required
- `urine_changes`: boolean, required
- `fatigue_weakness`: boolean, required
- `frequent_urination`: boolean, required
- `created_at`: datetime

### lab_results

Stores laboratory values submitted during evaluation.

Columns:

- `id`: integer primary key
- `prediction_id`: foreign key to predictions.id, required
- `serum_creatinine`: float, required
- `blood_urea`: float, required
- `albumin`: float, required
- `hemoglobin`: float, required
- `potassium`: float, required
- `blood_glucose`: float, required
- `red_blood_cells`: string, required
- `pus_cells`: string, required
- `created_at`: datetime

### health_tips

Optional table if health tips are database-managed.

Columns:

- `id`: integer primary key
- `title`: string, required
- `body`: text, required
- `created_at`: datetime

### faqs

Optional table if FAQs are database-managed.

Columns:

- `id`: integer primary key
- `question`: string, required
- `answer`: text, required
- `created_at`: datetime

## 8. ML Input Features

The UCI CKD dataset usually contains clinical and lab features such as:

- Age
- Blood pressure
- Specific gravity
- Albumin
- Sugar
- Red blood cells
- Pus cell
- Pus cell clumps
- Bacteria
- Blood glucose random
- Blood urea
- Serum creatinine
- Sodium
- Potassium
- Hemoglobin
- Packed cell volume
- White blood cell count
- Red blood cell count
- Hypertension
- Diabetes mellitus
- Coronary artery disease
- Appetite
- Pedal edema
- Anemia
- Class target

The app form should use a focused subset that maps well to the product workflow:

### Symptoms and Medical History

- `diabetes_mellitus`
- `hypertension`
- `loss_of_appetite`
- `nausea_vomiting`
- `body_swelling`
- `sudden_weight_changes`
- `urine_changes`
- `fatigue_weakness`
- `frequent_urination`

### Laboratory Values

- `serum_creatinine`
- `blood_urea`
- `albumin`
- `hemoglobin`
- `potassium`
- `blood_glucose`
- `red_blood_cells`
- `pus_cells`

### Important ML Note

The original UCI CKD target is binary, usually CKD or not CKD. Therefore, the model should predict CKD probability first. The application should convert that probability into a user-friendly risk category:

- Low risk: probability less than 0.40
- Medium risk: probability from 0.40 to 0.69
- High risk: probability 0.70 or higher

## 9. Prediction Output Format

Internal model output:

```json
{
  "model_prediction": "CKD",
  "ckd_probability": 0.86
}
```

Application output:

```json
{
  "risk_category": "High",
  "ckd_probability": 0.86,
  "model_prediction": "CKD",
  "contributing_factors": [
    "High serum creatinine",
    "Elevated blood urea",
    "Hypertension reported",
    "Low hemoglobin"
  ],
  "recommendation": "High risk detected. Please consult a nephrologist for professional medical evaluation and additional laboratory testing."
}
```

## 10. Risk Mapping Rules

### Low Risk

Condition:

- `ckd_probability < 0.40`

Recommendation:

- Maintain healthy habits, stay hydrated, monitor blood pressure and blood sugar, and seek medical advice if symptoms persist.

### Medium Risk

Condition:

- `0.40 <= ckd_probability < 0.70`

Recommendation:

- Some risk indicators are present. Schedule a medical checkup and consider repeat kidney function tests.

### High Risk

Condition:

- `ckd_probability >= 0.70`

Recommendation:

- High risk detected. Consult a nephrologist for professional evaluation and additional laboratory testing.

## 11. Contributing Factor Logic

The first version can use rule-based contributing factors from submitted values. Later versions can add SHAP or model explainability.

Example rules:

- Serum creatinine above normal threshold: "High serum creatinine"
- Blood urea above normal threshold: "Elevated blood urea"
- Hemoglobin below normal threshold: "Low hemoglobin"
- Potassium above normal threshold: "High potassium"
- Blood glucose above normal threshold: "Elevated blood glucose"
- Albumin above normal urine value: "Albumin detected"
- Hypertension true: "Hypertension reported"
- Diabetes mellitus true: "Diabetes mellitus reported"
- Red blood cells abnormal: "Abnormal red blood cells"
- Pus cells abnormal: "Abnormal pus cells"
- Body swelling true: "Body swelling reported"
- Urine changes true: "Urine changes reported"

## 12. Validation Rules

### Auth Validation

- Full name: required, 2 to 100 characters.
- Email: required, valid format, unique.
- Password: required, at least 8 characters.
- Confirm password: must match password.

### Symptom Validation

Every symptom field must be boolean:

- `true`
- `false`

### Lab Value Validation

Recommended first-version ranges:

- `serum_creatinine`: 0.1 to 20.0 mg/dL
- `blood_urea`: 1 to 300 mg/dL
- `albumin`: 0 to 5
- `hemoglobin`: 3 to 20 g/dL
- `potassium`: 1.0 to 10.0 mEq/L
- `blood_glucose`: 40 to 600 mg/dL
- `red_blood_cells`: `normal` or `abnormal`
- `pus_cells`: `normal` or `abnormal`

Validation behavior:

- Reject missing required fields.
- Reject non-numeric values for numeric fields.
- Reject values outside accepted ranges.
- Return clear field-level validation errors.

## 13. Security Requirements

- Hash passwords with bcrypt.
- Use JWT authentication for protected routes.
- Store JWT in httpOnly cookies if possible.
- If using localStorage for a school/demo project, keep the implementation simple and document the tradeoff.
- Validate all backend requests.
- Restrict prediction history by logged-in user ID.
- Use CORS allowlist in production.
- Keep secrets in environment variables.
- Never commit `.env` files.

## 14. Medical Disclaimer

Every result page and PDF report should include:

```text
This prediction is for educational and screening support only. It is not a medical diagnosis and should not replace consultation with a qualified healthcare professional.
```

## 15. Suggested Backend Folder Structure

```text
backend/
  app/
    __init__.py
    config.py
    extensions.py
    models/
      __init__.py
      user.py
      prediction.py
      symptom_entry.py
      lab_result.py
    routes/
      __init__.py
      auth.py
      health.py
      predictions.py
      tips.py
    schemas/
      __init__.py
      auth_schema.py
      prediction_schema.py
    services/
      __init__.py
      ml_service.py
      recommendation_service.py
      pdf_service.py
    ml/
      kidney_model_pipeline.pkl
      feature_names.json
    utils/
      __init__.py
      responses.py
      validators.py
  migrations/
  tests/
    test_auth.py
    test_predictions.py
  .env.example
  Dockerfile
  requirements.txt
  run.py
```

## 16. Suggested ML Folder Structure

```text
ml/
  data/
    kidney_disease.csv
  notebooks/
    exploration.ipynb
  src/
    train_model.py
    evaluate_model.py
  artifacts/
    kidney_model_pipeline.pkl
    feature_names.json
    metrics.json
  README.md
```

## 17. Suggested Frontend Folder Structure

```text
frontend/
  src/
    api/
      client.ts
      auth.ts
      predictions.ts
    assets/
    components/
      common/
        Button.tsx
        Input.tsx
        Badge.tsx
        ProtectedRoute.tsx
      dashboard/
        RecentPredictionsTable.tsx
        HealthTips.tsx
        FAQAccordion.tsx
      evaluation/
        EvaluationStepper.tsx
        SymptomsStep.tsx
        LabValuesStep.tsx
        ReviewStep.tsx
      results/
        RiskGauge.tsx
        ContributingFactors.tsx
    hooks/
      useAuth.ts
    layouts/
      AppLayout.tsx
      AuthLayout.tsx
    pages/
      LoginPage.tsx
      RegisterPage.tsx
      DashboardPage.tsx
      EvaluationPage.tsx
      ResultPage.tsx
      HistoryPage.tsx
      PredictionDetailPage.tsx
      ProfilePage.tsx
    routes/
      AppRoutes.tsx
    schemas/
      authSchema.ts
      evaluationSchema.ts
    types/
      auth.ts
      prediction.ts
    utils/
      risk.ts
    App.tsx
    main.tsx
  .env.example
  index.html
  package.json
  tailwind.config.js
  vite.config.ts
```

## 18. Environment Variables

### Backend

```text
FLASK_ENV=development
SECRET_KEY=change-me
JWT_SECRET_KEY=change-me
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/kidney_app
FRONTEND_URL=http://localhost:5173
MODEL_PATH=app/ml/kidney_model_pipeline.pkl
FEATURE_NAMES_PATH=app/ml/feature_names.json
```

### Frontend

```text
VITE_API_BASE_URL=http://localhost:5000/api
```

## 19. Development Milestones

### Milestone 1: ML Foundation

- Download or place UCI CKD CSV.
- Train model pipeline.
- Save model artifacts.
- Confirm a sample prediction works locally.

### Milestone 2: Backend Foundation

- Create Flask app factory.
- Connect PostgreSQL.
- Add migrations.
- Add health route.
- Add auth.

### Milestone 3: Prediction API

- Add prediction validation.
- Load ML model.
- Generate risk category.
- Save prediction history.
- Generate PDF report.

### Milestone 4: Frontend Foundation

- Create Vite React app.
- Add routing.
- Add auth pages.
- Add protected dashboard.

### Milestone 5: Evaluation UX

- Build multi-step form.
- Connect to prediction API.
- Show results page.
- Add history and PDF download.

### Milestone 6: Deployment

- Dockerize backend.
- Deploy backend and database to Render.
- Deploy frontend to Vercel.
- Configure environment variables.

## 20. Step-by-Step AI Build Prompts

### Step 1: ML Model

```text
Write a Python training script for a chronic kidney disease risk prediction model using the UCI CKD dataset. Use Random Forest, SVM, and XGBoost inside a soft VotingClassifier. The original dataset target is binary, so train the model to predict CKD probability, then map probability to risk categories: Low, Medium, High. Include data loading, preprocessing, missing value handling, categorical encoding, numeric scaling, train/test split, model training, evaluation, and save the full preprocessing plus model pipeline as kidney_model_pipeline.pkl using joblib. Also save feature_names.json and metrics.json.
```

### Step 2: Flask Backend Scaffold

```text
Create a Flask REST API project for the kidney disease prediction app using the app factory pattern. Include config files for development and production, Flask-SQLAlchemy, Flask-Migrate, PostgreSQL, Flask-JWT-Extended, Flask-Bcrypt, Flask-CORS, and a /api/health route. Use the folder structure from TECHNICAL_PLAN.md.
```

### Step 3: Auth and Models

```text
Add SQLAlchemy models for User, Prediction, SymptomEntry, and LabResult. Then implement /api/auth/register, /api/auth/login, and /api/auth/me with bcrypt password hashing, JWT generation, validation, and clear error responses.
```

### Step 4: Prediction Route

```text
Implement POST /api/predict. It should accept symptoms and lab values as JSON, validate input, load kidney_model_pipeline.pkl, predict CKD probability, map probability to Low/Medium/High risk, generate contributing factors and recommendations, save the prediction with linked symptom and lab records, and return the saved prediction response.
```

### Step 5: History and PDF Routes

```text
Add GET /api/predictions, GET /api/predictions/:id, and GET /api/predictions/:id/pdf. The PDF should be generated with ReportLab and include patient name, date, symptoms, lab values, risk result, probability, contributing factors, recommendation, and medical disclaimer.
```

### Step 6: React Scaffold and Auth UI

```text
Create a React Vite TypeScript frontend with TailwindCSS. Add React Router protected routes, Axios API client, auth state management, Login page, Register page, validation with React Hook Form and Zod, JWT handling, and redirect logic.
```

### Step 7: Dashboard

```text
Build the main dashboard for the kidney disease app. Include welcome card with user name, Start Evaluation button, recent predictions table with risk badges, health tips, FAQs accordion, profile link, and logout.
```

### Step 8: Multi-Step Evaluation Form

```text
Build a multi-step kidney evaluation form in React. Step 1 collects symptoms and medical history with checkboxes or toggles. Step 2 collects lab values with numeric inputs and select fields. Step 3 reviews the data. Validate each step before moving forward and POST to /api/predict on submit.
```

### Step 9: Results and History UI

```text
Build the prediction results page, prediction history page, and prediction detail page. The results page should show Low/Medium/High risk with a color-coded badge, Recharts radial gauge, probability score, contributing factors, recommendation, Download PDF, View History, and Retake Evaluation actions.
```

### Step 10: Docker and Deployment

```text
Write Dockerfile and docker-compose.yml for the Flask backend, PostgreSQL, and Redis. Then explain how to deploy the backend to Render and the React frontend to Vercel, including environment variables and production CORS setup.
```

## 21. Success Criteria

The project is complete when:

- A user can register and log in.
- A logged-in user can start an evaluation.
- Symptoms and lab values are validated.
- The backend returns a Low, Medium, or High risk result.
- Prediction results include contributing factors and recommendations.
- Predictions are saved to user history.
- Users can download PDF reports.
- The frontend is responsive and usable.
- The backend and frontend can run locally.
- The app can be deployed with environment variables.


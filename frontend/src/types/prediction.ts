export type RiskCategory = "Low" | "Medium" | "High";

export type PredictionSummary = {
  id: number;
  risk_category: RiskCategory;
  ckd_probability: number;
  model_prediction: "CKD" | "Not CKD";
  created_at: string | null;
};

export type SymptomPayload = {
  diabetes_mellitus: boolean;
  hypertension: boolean;
  loss_of_appetite: boolean;
  nausea_vomiting: boolean;
  body_swelling: boolean;
  sudden_weight_changes: boolean;
  urine_changes: boolean;
  fatigue_weakness: boolean;
  frequent_urination: boolean;
};

export type LabValuesPayload = {
  serum_creatinine: number;
  blood_urea: number;
  albumin: number;
  hemoglobin: number;
  potassium: number;
  blood_glucose: number;
  red_blood_cells: "normal" | "abnormal";
  pus_cells: "normal" | "abnormal";
};

export type PredictionPayload = {
  symptoms: SymptomPayload;
  lab_values: LabValuesPayload;
};

export type PredictionDetail = PredictionSummary & {
  contributing_factors: string[];
  recommendation: string;
  symptoms: SymptomPayload;
  lab_values: LabValuesPayload;
};

export type PredictionResponse = {
  message: string;
  prediction: PredictionDetail;
  prediction_id: number;
  risk_category: RiskCategory;
  ckd_probability: number;
  model_prediction: "CKD" | "Not CKD";
  contributing_factors: string[];
  recommendation: string;
  created_at: string | null;
};

export type PredictionDetailResponse = {
  message: string;
  prediction: PredictionDetail;
};

export type PredictionListResponse = {
  message: string;
  predictions: PredictionSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
};

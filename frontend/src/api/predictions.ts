import { apiClient } from "./client";
import type {
  PredictionDetailResponse,
  PredictionListResponse,
  PredictionPayload,
  PredictionResponse,
} from "../types/prediction";

export async function fetchPredictions({
  page = 1,
  limit = 10,
  risk,
}: {
  page?: number;
  limit?: number;
  risk?: string;
} = {}): Promise<PredictionListResponse> {
  const response = await apiClient.get<PredictionListResponse>("/predictions", {
    params: { page, limit, risk: risk || undefined },
  });
  return response.data;
}

export async function fetchRecentPredictions(limit = 5): Promise<PredictionListResponse> {
  return fetchPredictions({ page: 1, limit });
}

export async function createPrediction(
  payload: PredictionPayload,
): Promise<PredictionResponse> {
  const response = await apiClient.post<PredictionResponse>("/predict", payload);
  return response.data;
}

export async function fetchPredictionDetail(
  predictionId: string | number,
): Promise<PredictionDetailResponse> {
  const response = await apiClient.get<PredictionDetailResponse>(
    `/predictions/${predictionId}`,
  );
  return response.data;
}

export async function downloadPredictionPdf(predictionId: string | number) {
  const response = await apiClient.get<Blob>(`/predictions/${predictionId}/pdf`, {
    responseType: "blob",
  });
  return response.data;
}

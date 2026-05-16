import { Navigate, useParams } from "react-router-dom";

export function PredictionDetailPage() {
  const { predictionId } = useParams();

  return <Navigate to={`/results/${predictionId}`} replace />;
}

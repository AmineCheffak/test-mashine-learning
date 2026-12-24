
export interface PredictionResponse {
  message: string;
  prediction: "spam" | "ham";
  is_spam: boolean;
  confidence: number;
}

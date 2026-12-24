import joblib

from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="Spam Detection API",
    description="Machine Learning REST API for Spam Detection",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = Path(__file__).parent / "models" / "spam_detector.joblib"

model = joblib.load(MODEL_PATH)


class MessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "Spam Detection API is running"
    }


@app.post("/api/predict")
def predict_message(data: MessageRequest):

    message = data.message.strip()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    prediction = model.predict([message])[0]

    probabilities = model.predict_proba([message])[0]

    classes = model.classes_

    confidence = float(
        probabilities[list(classes).index(prediction)]
    )

    return {
        "message": message,
        "prediction": prediction,
        "is_spam": prediction == "spam",
        "confidence": round(confidence * 100, 2)
    }
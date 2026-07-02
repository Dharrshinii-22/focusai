from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from model import predict_attention_decay

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class SessionData(BaseModel):
    duration_minutes: int
    focus_score: float

class PredictionRequest(BaseModel):
    user_id: int
    sessions: List[SessionData]

class PredictionResponse(BaseModel):
    predicted_focus_score: float
    recommended_session_duration: int
    recommended_break_duration: int
    optimal_study_time: str
    productivity_score: float

@app.get("/")
def health_check():
    return {"status": "ML Service is running"}

@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    session_list = [
        {
            "duration_minutes": s.duration_minutes,
            "focus_score": s.focus_score
        }
        for s in request.sessions
    ]
    result = predict_attention_decay(session_list)
    return result
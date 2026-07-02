import numpy as np
from sklearn.linear_model import LinearRegression

def predict_attention_decay(session_data):
    """
    Takes session history and predicts attention score over time.
    session_data: list of dicts with duration_minutes and focus_score
    """
    if len(session_data) < 2:
        return {
            "predicted_focus_score": 70.0,
            "recommended_session_duration": 25,
            "recommended_break_duration": 5,
            "optimal_study_time": "Morning",
            "productivity_score": 70.0
        }

    durations = np.array([s["duration_minutes"] for s in session_data]).reshape(-1, 1)
    scores = np.array([s["focus_score"] for s in session_data])

    model = LinearRegression()
    model.fit(durations, scores)

    # Predict score for next session (average duration + 10)
    avg_duration = float(np.mean(durations))
    next_duration = avg_duration + 10
    predicted_score = float(model.predict([[next_duration]])[0])
    predicted_score = max(0.0, min(100.0, predicted_score))

    # Recommend session duration based on average score
    avg_score = float(np.mean(scores))
    if avg_score >= 80:
        recommended_duration = 45
        recommended_break = 10
    elif avg_score >= 60:
        recommended_duration = 30
        recommended_break = 7
    else:
        recommended_duration = 20
        recommended_break = 5

    # Productivity score
    productivity = round(avg_score * 0.9 + predicted_score * 0.1, 2)

    return {
        "predicted_focus_score": round(predicted_score, 2),
        "recommended_session_duration": recommended_duration,
        "recommended_break_duration": recommended_break,
        "optimal_study_time": "Morning",
        "productivity_score": productivity
    }
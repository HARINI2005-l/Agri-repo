from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import joblib
import numpy as np
import os
import json

app = FastAPI(title="AI Crop Recommendation API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for demo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model
MODEL_PATH = "models/crop_model.pkl"
try:
    model_data = joblib.load(MODEL_PATH)
    model = model_data['model']
    features = model_data['features']
    classes = model_data['classes']
    accuracy = model_data['accuracy']
except Exception as e:
    model, features, classes, accuracy = None, [], [], 0.0
    print(f"Failed to load model: {e}")

# Fake DB for auth
users_db = {}

class UserAuth(BaseModel):
    email: str
    password: str

class CropInput(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float
    region: str = ""

@app.get("/")
def read_root():
    return {"message": "AI Crop Recommendation API is running."}

@app.post("/api/auth/signup")
def signup(user: UserAuth):
    if user.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    users_db[user.email] = user.password
    return {"message": "User registered successfully", "token": f"fake-jwt-token-{user.email}"}

@app.post("/api/auth/login")
def login(user: UserAuth):
    if user.email not in users_db or users_db[user.email] != user.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Login successful", "token": f"fake-jwt-token-{user.email}"}

def get_fertilizer_suggestion(crop, n, p, k, ph):
    suggestion = "Your soil nutrients look well-balanced for this crop."
    if n < 40:
        suggestion = "Nitrogen is low. Consider applying Urea or NPK fertilizers."
    elif p < 20:
        suggestion = "Phosphorus is low. Consider applying DAP or Superphosphate."
    elif k < 20:
        suggestion = "Potassium is low. Consider applying Muriate of Potash (MOP)."
    elif ph < 6.0:
        suggestion = "Soil is acidic. Consider adding agricultural lime."
    elif ph > 7.5:
        suggestion = "Soil is alkaline. Consider adding sulfur or organic compost."
    return suggestion

def get_profitability(crop):
    # Mock profitability logic
    high_profit = ['Apple', 'Coffee', 'Cotton', 'Grapes', 'Pomegranate']
    medium_profit = ['Rice', 'Wheat', 'Sugarcane', 'Banana', 'Mango', 'Orange', 'Papaya']
    if crop in high_profit:
        return "High"
    elif crop in medium_profit:
        return "Medium"
    else:
        return "Medium"

@app.post("/api/predict")
def predict_crop(data: CropInput):
    if model is None:
        raise HTTPException(status_code=500, detail="Model is not trained yet.")
        
    input_features = np.array([[data.N, data.P, data.K, data.temperature, data.humidity, data.ph, data.rainfall]])
    
    # Predict probabilities
    probabilities = model.predict_proba(input_features)[0]
    
    # Get top 3 indices
    top_3_idx = np.argsort(probabilities)[-3:][::-1]
    
    top_3_crops = []
    for idx in top_3_idx:
        crop_name = classes[idx]
        confidence = probabilities[idx]
        top_3_crops.append({
            "crop": crop_name,
            "confidence": float(confidence),
            "profitability": get_profitability(crop_name)
        })
        
    best_crop = top_3_crops[0]
    
    # Generate explanation and fertilizer suggestions for the best crop
    explanation = f"{best_crop['crop']} is highly suitable given your specific soil and weather profile. "
    if data.rainfall > 150:
        explanation += "The high rainfall in your area is excellent for this crop."
    elif data.temperature > 25:
        explanation += "This crop thrives in the warm temperature provided."
        
    fertilizer = get_fertilizer_suggestion(best_crop['crop'], data.N, data.P, data.K, data.ph)
    
    return {
        "best_crop": best_crop,
        "alternative_crops": top_3_crops[1:],
        "explanation": explanation,
        "fertilizer_suggestion": fertilizer
    }

@app.get("/api/stats")
def get_stats():
    return {
        "accuracy": accuracy,
        "features": features
    }

@app.get("/api/stats/feature_importance")
def get_feature_importance():
    img_path = "models/feature_importance.png"
    if not os.path.exists(img_path):
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(img_path)

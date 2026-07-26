import os
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
import joblib

app = FastAPI()

# Enable CORS for frontend flexibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for model state
model = None
imputer = None
feature_names = []

# Define input schema (adjust variable fields to match your dataset columns exactly)
class PredictionRequest(BaseModel):
    age: float
    income: float

@app.on_event("startup")
def load_and_train_model():
    global model, imputer, feature_names

    # 1. First try to load the pre-trained model bundle
    try:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(base_dir, "model.pkl")

        if os.path.exists(model_path):
            bundle = joblib.load(model_path)
            model = bundle["pipeline"]
            feature_names = bundle["feature_columns"]
            imputer = None
            print("=== PRE-TRAINED ML MODEL PIPELINE LOADED SUCCESSFUL ===")
            return
    except Exception as e:
        print(f"=== FAILED TO LOAD PRE-TRAINED PIPELINE, FALLING BACK: {str(e)} ===")

    # 2. Fallback to live training from dataset.csv
    try:
        # Resolve dataset file location across structures safely
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        dataset_path = os.path.join(base_dir, "model-training", "dataset.csv")
        
        if not os.path.exists(dataset_path):
            raise FileNotFoundError(f"Missing dataset layout at {dataset_path}")

        # Read and prepare variables
        df = pd.read_csv(dataset_path)
        X = df.drop(columns=["score"])  # Adjust 'score' to match your target variable name
        y = df["score"]

        feature_names = list(X.columns)

        # Handle missing items and fit model inside memory
        imputer = SimpleImputer(strategy="mean")
        X_imputed = imputer.fit_transform(X)

        model = RandomForestClassifier(n_estimators=10, random_state=42)
        model.fit(X_imputed, y)
        print("=== ML MODEL TRAINED LIVE ON STARTUP SUCCESSFUL ===")
        
    except Exception as e:
        print(f"=== RE-TRAINING FAILED: {str(e)} ===")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "FastAPI ML Backend is running",
        "endpoints": {
            "predict": "/api/predict"
        }
    }

@app.post("/")
def predict_root(data: PredictionRequest):
    return predict(data)

@app.post("/api/predict")
def predict(data: PredictionRequest):
    global model, imputer, feature_names
    if model is None:
        raise HTTPException(status_code=503, detail="AI Brain state uninitialized.")
    
    try:
        # Parse coming request fields
        input_dict = {"age": data.age, "income": data.income}
        input_data = pd.DataFrame([input_dict])

        # Ensure we have the correct feature alignment
        if feature_names:
            input_data = input_data[feature_names]
        
        # If imputer is not None, we are using the live fallback model
        if imputer is not None:
            input_imputed = imputer.transform(input_data)
            prediction = model.predict(input_imputed)[0]
        else:
            # Using the pre-trained Pipeline directly
            prediction = model.predict(input_data)[0]

        return {"status": "success", "prediction": int(prediction)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

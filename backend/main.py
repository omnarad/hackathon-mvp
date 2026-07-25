import os
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.ensemble import RandomForestClassifier
from sklearn.imputer import SimpleImputer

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

@app.post("/api/predict")
def predict(data: PredictionRequest):
    global model, imputer, feature_names
    if model is None:
        raise HTTPException(status_code=503, detail="AI Brain state uninitialized.")
    
    try:
        # Parse coming request fields
        input_data = pd.DataFrame([[data.age, data.income]], columns=feature_names)
        input_imputed = imputer.transform(input_data)
        
        prediction = model.predict(input_imputed)[0]
        return {"status": "success", "prediction": int(prediction)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

import pickle
from contextlib import asynccontextmanager
from typing import Any, Dict

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------------------------------------------------------------------------
# Model state shared across requests
# ---------------------------------------------------------------------------

model_state: Dict[str, Any] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the ML model on startup and release resources on shutdown."""
    try:
        with open("model.pkl", "rb") as f:
            model_state["model"] = pickle.load(f)
        print("✅ model.pkl loaded successfully.")
    except FileNotFoundError:
        print("⚠️  model.pkl not found. /api/predict will return 503 until the model is available.")
        model_state["model"] = None
    yield
    model_state.clear()


# ---------------------------------------------------------------------------
# App initialisation
# ---------------------------------------------------------------------------

app = FastAPI(title="Hackathon MVP API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class PredictRequest(BaseModel):
    """Accepts an arbitrary JSON object whose keys become DataFrame columns."""
    data: Dict[str, Any]


class PredictResponse(BaseModel):
    prediction: Any


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model_state.get("model") is not None}


@app.post("/api/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    """
    Accepts a JSON body of the form::

        { "data": { "feature1": value, "feature2": value, ... } }

    Converts it to a single-row pandas DataFrame, feeds it to the loaded
    model, and returns the prediction.
    """
    model = model_state.get("model")
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded. Ensure model.pkl exists in the working directory.",
        )

    try:
        # Wrap scalar values in lists so pandas creates a single-row DataFrame
        row = {k: [v] for k, v in request.data.items()}
        df = pd.DataFrame(row)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Failed to parse input data: {exc}") from exc

    try:
        result = model.predict(df)
        # Convert numpy types to native Python for JSON serialisation
        prediction = result.tolist() if hasattr(result, "tolist") else result
        # Unwrap single-element lists for a cleaner response
        if isinstance(prediction, list) and len(prediction) == 1:
            prediction = prediction[0]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc

    return PredictResponse(prediction=prediction)


# ---------------------------------------------------------------------------
# Entry point (for local development)
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

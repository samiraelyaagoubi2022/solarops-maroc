import joblib
import pandas as pd
from typing import List
from fastapi import FastAPI
from pydantic import BaseModel
from prometheus_fastapi_instrumentator import Instrumentator
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="SolarOps Maroc API", description="API de prévision solaire")

# 1. Métriques Prometheus exposées sur /metrics
Instrumentator().instrument(app).expose(
    app,
    endpoint="/metrics",
    include_in_schema=False,
)

# 2. CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Chargement du modèle
MODEL_PATH = "/app/models/model.pkl"
model = joblib.load(MODEL_PATH)


class SolarFeatures(BaseModel):
    hour_sin: float
    hour_cos: float
    month_sin: float
    month_cos: float
    radiation_lag_24h: float
    solar_zenith: float
    clear_sky_proxy: float
    temperature_2m: float
    relative_humidity_2m: float
    surface_pressure: float
    cloud_cover: float
    cloud_cover_low: float
    cloud_cover_mid: float
    cloud_cover_high: float
    wind_speed_10m: float
    wind_direction_10m: float


class BatchRequest(BaseModel):
    rows: List[SolarFeatures]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
def predict(features: SolarFeatures):
    input_df = pd.DataFrame([features.dict()])
    prediction = model.predict(input_df)[0]
    return {"prediction_kw": round(float(prediction), 2)}


@app.post("/predict_batch")
def predict_batch(req: BatchRequest):
    if not req.rows:
        return {"predictions": []}

    df = pd.DataFrame([r.dict() for r in req.rows])
    predictions = model.predict(df)

    if hasattr(model, "estimators_"):
        all_preds = [tree.predict(df.values) for tree in model.estimators_]
        all_preds_df = pd.DataFrame(all_preds)
        low = all_preds_df.quantile(0.10).values
        high = all_preds_df.quantile(0.90).values
    else:
        low = predictions
        high = predictions

    return {
        "predictions": [
            {
                "kw": max(0.0, float(p)),
                "low": max(0.0, float(l)),
                "high": max(0.0, float(h)),
            }
            for p, l, h in zip(predictions, low, high)
        ]
    }
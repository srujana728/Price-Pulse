"""
app.py  –  Price Pulse Flask Backend
Endpoints:
  POST /predict   → returns recommended price
  GET  /products  → returns all products from localStorage (managed by frontend)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# ── Load trained model ────────────────────────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), "price_model.pkl")

with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)

print("✅ Model loaded successfully")

# ── Rarity / Demand mappings (match frontend dropdowns) ──────────────────────
RARITY_MAP = {
    "low":    0,    # Rarity_Encoded 0 → score 0
    "medium": 50,   # Rarity_Encoded 1 → score 50
    "high":   100,  # Rarity_Encoded 2 → score 100
}

DEMAND_MAP = {
    "low":    0,    # no demand premium
    "medium": 50,
    "high":   100,
}


# ── /predict ──────────────────────────────────────────────────────────────────
@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    try:
        manufacturing_cost = float(data.get("manufacturing_cost", 0))
        stock              = float(data.get("stock", 50))          # 0–200
        quantity           = float(data.get("quantity", 50))       # 0–200
        rarity_label       = str(data.get("rarity", "medium")).lower()
        demand_label       = str(data.get("demand", "medium")).lower()

        # Normalise stock & quantity to 0–100 (assume max 200)
        stock_norm  = min((stock  / 200) * 100, 100)
        qty_norm    = min((quantity / 200) * 100, 100)
        rarity_score = RARITY_MAP.get(rarity_label, 50)
        demand_score = DEMAND_MAP.get(demand_label, 50)

        features = np.array([[
            manufacturing_cost,
            stock_norm,
            qty_norm,
            rarity_score,
            demand_score
        ]])

        predicted = model.predict(features)[0]
        predicted = round(float(predicted), 2)

        # Sanity clamp: never below cost * 0.9
        predicted = max(predicted, manufacturing_cost * 0.9)

        return jsonify({
            "recommended_price": predicted,
            "breakdown": {
                "manufacturing_cost": manufacturing_cost,
                "stock_norm": round(stock_norm, 1),
                "qty_norm": round(qty_norm, 1),
                "rarity_score": rarity_score,
                "demand_score": demand_score,
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


# ── health check ──────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)

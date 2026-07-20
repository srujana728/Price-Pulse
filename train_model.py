"""
train_model.py
Trains a Random Forest model on the Flipkart dataset to predict dynamic pricing.
Features: manufacturing_cost (retail_price), stock, quantity, rarity_encoded, demand (overall_rating)
Target: a realistic selling price derived from the dataset
"""

import pandas as pd
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, r2_score

# ── Load dataset ──────────────────────────────────────────────────────────────
df = pd.read_csv("data/flipkart_modified.csv")
df.columns = df.columns.str.strip()

print("Columns:", df.columns.tolist())
print("Shape:", df.shape)

# ── Drop rows with missing critical values ────────────────────────────────────
df = df.dropna(subset=["retail_price", "discounted_price", "overall_rating",
                        "Stock_Level", "Quantity", "Rarity_Encoded"])

# ── Feature engineering ───────────────────────────────────────────────────────
# manufacturing_cost ≈ 55–75% of retail price (simulated)
np.random.seed(42)
df["manufacturing_cost"] = df["retail_price"] * np.random.uniform(0.55, 0.75, len(df))

# Demand score: normalise overall_rating (0–5) → 0–100
# Ratings below 2.5 = low demand (0), 2.5–4 = medium (50), above 4 = high (100)
df["demand_score"] = pd.cut(
    df["overall_rating"],
    bins=[-0.1, 2.5, 4.0, 5.0],
    labels=[0, 50, 100]
).astype(float)

# Rarity score: Rarity_Encoded is already 0/1/2 → scale to 0/50/100
df["rarity_score"] = df["Rarity_Encoded"] * 50  # 0, 50, 100

# Stock normalised 0–100 (higher stock → lower price pressure)
stock_max = df["Stock_Level"].max()
df["stock_norm"] = (df["Stock_Level"] / stock_max) * 100

# Quantity normalised 0–100
qty_max = df["Quantity"].max()
df["qty_norm"] = (df["Quantity"] / qty_max) * 100

# ── Target variable ───────────────────────────────────────────────────────────
# Price formula — no fixed base markup; margin is entirely driven by parameters:
#
#   margin = base_margin (5%)
#           + demand premium  : 0% (low) → 40% (high)   based on demand_score 0–100
#           + rarity premium  : 0% (low) → 25% (high)   based on rarity_score 0–100
#           - stock discount  : 0% (low stock) → 12% (overstocked)
#
# Examples:
#   cost=800, low demand (20), low rarity (0),  stock=50 (norm 25)
#     → 800 * (1.05 + 0.40*0.20 + 0.25*0.00 - 0.12*0.25)
#     → 800 * (1.05 + 0.08 + 0 - 0.03) = 800 * 1.10 = ₹880  ✓
#
#   cost=800, high demand (80), high rarity (100), stock=10 (norm 5)
#     → 800 * (1.05 + 0.40*0.80 + 0.25*1.00 - 0.12*0.05)
#     → 800 * (1.05 + 0.32 + 0.25 - 0.006) = 800 * 1.614 = ₹1291  ✓

df["target_price"] = df["manufacturing_cost"] * (
    1.05
    + 0.40 * (df["demand_score"] / 100)
    + 0.25 * (df["rarity_score"] / 100)
    - 0.12 * (df["stock_norm"] / 100)
    + np.random.normal(0, 0.02, len(df))   # tiny noise (±2% of cost)
)

# Clip to sensible range: cost*1.02 → cost*1.80
df["target_price"] = df["target_price"].clip(
    lower=df["manufacturing_cost"] * 1.02,
    upper=df["manufacturing_cost"] * 1.80
)

# ── Features & target ─────────────────────────────────────────────────────────
FEATURES = ["manufacturing_cost", "stock_norm", "qty_norm", "rarity_score", "demand_score"]
X = df[FEATURES].values
y = df["target_price"].values

# ── Train / test split ────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# ── Train model ───────────────────────────────────────────────────────────────
model = RandomForestRegressor(n_estimators=200, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

# ── Evaluate ──────────────────────────────────────────────────────────────────
preds = model.predict(X_test)
print(f"MAE  : ₹{mean_absolute_error(y_test, preds):.2f}")
print(f"R²   : {r2_score(y_test, preds):.4f}")

# ── Save model ────────────────────────────────────────────────────────────────
model_path = "backend/price_model.pkl"
with open(model_path, "wb") as f:
    pickle.dump(model, f)

print(f"\nModel saved to {model_path}")

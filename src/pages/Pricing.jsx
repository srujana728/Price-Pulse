import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getPricePrediction } from "../services/api";
import logo from "../assets/pulse-logo.png";

function Pricing() {
  const location = useLocation();
  const navigate = useNavigate();

  const product = location.state?.product;
  const index   = location.state?.index;

  // ── Form state (pre-filled from product) ────────────────────────────────
  const [cost,     setCost]     = useState(product?.cost     ?? "");
  const [stock,    setStock]    = useState(product?.stock    ?? "");
  const [quantity, setQuantity] = useState(product?.quantity ?? "");
  const [rarity,   setRarity]   = useState(product?.rarity   ?? "medium");
  const [demand,   setDemand]   = useState(product?.demand   ?? "medium");

  // ── Result state ─────────────────────────────────────────────────────────
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!cost || !stock || !quantity) {
      setError("Please fill in all numeric fields.");
      return;
    }

    setLoading(true);
    const res = await getPricePrediction({
      manufacturing_cost: Number(cost),
      stock:              Number(stock),
      quantity:           Number(quantity),
      rarity,
      demand,
    });
    setLoading(false);

    if (!res) {
      setError("Could not reach the backend. Make sure the Flask server is running on port 5000.");
      return;
    }

    setResult(res);
  };

  // ── Apply price & go back to dashboard ───────────────────────────────────
  const handleApply = () => {
    navigate("/dashboard", {
      state: {
        updatedIndex: index,
        updatedPrice: result.recommended_price,
      },
    });
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const margin = result
    ? Math.round(((result.recommended_price - Number(cost)) / Number(cost)) * 100)
    : null;

  const rarityLabel = { low: "Low Rarity", medium: "Medium Rarity", high: "High Rarity" };
  const demandLabel = { low: "Low Demand", medium: "Medium Demand", high: "High Demand" };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Navbar ── */}
      <nav className="bg-slate-900 text-white px-8 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
          <img src={logo} alt="Price Pulse" className="h-8 w-auto" />
          <span className="font-bold text-lg">Price Pulse</span>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="text-sm text-slate-400 hover:text-white transition"
        >
          ← Back to Dashboard
        </button>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">

        {/* ── Page header ── */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">AI Price Recommendation</h1>
          {product && (
            <p className="text-slate-500 text-sm mt-1">
              Product: <span className="font-semibold text-slate-700">{product.name}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* ── Left: Input form ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
              <span className="text-xl">⚙️</span> Pricing Parameters
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Manufacturing Cost (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="e.g. 800"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm
                             focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Stock Level
                </label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm
                             focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  required
                />
                <p className="text-xs text-slate-400 mt-1">
                  Higher stock → lower price pressure
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Quantity (units sold / expected)
                </label>
                <input
                  type="number"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 30"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm
                             focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Rarity
                </label>
                <select
                  value={rarity}
                  onChange={(e) => setRarity(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm
                             focus:outline-none focus:ring-2 focus:ring-cyan-400 bg-white"
                >
                  <option value="low">Low Rarity — common product</option>
                  <option value="medium">Medium Rarity — somewhat unique</option>
                  <option value="high">High Rarity — rare / exclusive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Demand
                </label>
                <select
                  value={demand}
                  onChange={(e) => setDemand(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm
                             focus:outline-none focus:ring-2 focus:ring-cyan-400 bg-white"
                >
                  <option value="low">Low Demand</option>
                  <option value="medium">Medium Demand</option>
                  <option value="high">High Demand</option>
                </select>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm
                                rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60
                           text-white font-bold rounded-xl transition-all mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Calculating…
                  </span>
                ) : "Get AI Recommended Price"}
              </button>
            </form>
          </div>

          {/* ── Right: Result ── */}
          <div className="flex flex-col gap-5">

            {/* Result card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-1">
              <h2 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
                <span className="text-xl">🤖</span> AI Recommendation
              </h2>

              {result ? (
                <div className="space-y-4">
                  {/* Big price */}
                  <div className="text-center py-6 bg-gradient-to-br from-cyan-50 to-teal-50
                                  rounded-xl border border-cyan-100">
                    <p className="text-sm text-slate-500 mb-1">Recommended Price</p>
                    <p className="text-5xl font-extrabold text-cyan-600">
                      ₹{result.recommended_price}
                    </p>
                    {margin !== null && (
                      <p className={`text-sm font-semibold mt-2 ${margin >= 0 ? "text-green-600" : "text-red-500"}`}>
                        {margin >= 0 ? "+" : ""}{margin}% margin over cost
                      </p>
                    )}
                  </div>

                  {/* Breakdown */}
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                    <p className="font-semibold text-slate-600 mb-2">Input Summary</p>
                    {[
                      ["Manufacturing Cost", `₹${result.breakdown.manufacturing_cost}`],
                      ["Stock (normalised)", `${result.breakdown.stock_norm}/100`],
                      ["Quantity (normalised)", `${result.breakdown.qty_norm}/100`],
                      ["Rarity Score", `${result.breakdown.rarity_score}/100`],
                      ["Demand Score", `${result.breakdown.demand_score}/100`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-slate-600">
                        <span className="text-slate-400">{k}</span>
                        <span className="font-medium">{v}</span>
                      </div>
                    ))}
                  </div>

                  {/* Apply button */}
                  {index !== undefined && (
                    <button
                      onClick={handleApply}
                      className="w-full py-3 bg-green-600 hover:bg-green-500 text-white
                                 font-bold rounded-xl transition-all"
                    >
                      ✅ Apply Price to Dashboard
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                  <span className="text-5xl mb-3">💡</span>
                  <p className="text-sm text-center">
                    Fill in the parameters and click<br />
                    <strong className="text-slate-600">Get AI Recommended Price</strong>
                  </p>
                </div>
              )}
            </div>

            {/* How it works card */}
            <div className="bg-slate-800 text-white rounded-2xl p-5 text-sm">
              <p className="font-semibold mb-3 text-cyan-400">How the model works</p>
              <ul className="space-y-1.5 text-slate-300">
                <li>📊 Trained on 918 Flipkart products</li>
                <li>🌲 Random Forest Regressor (200 trees)</li>
                <li>📈 R² accuracy: <strong className="text-white">98.7%</strong></li>
                <li>⚡ Features: cost, stock, quantity, rarity, demand</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pricing;

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/pulse-logo.png";

const DEFAULT_PRODUCTS = [
  { name: "Running Shoes",  cost: 800,  stock: 50,  quantity: 30, rarity: "medium", demand: "high",   price: null },
  { name: "Wireless Headphones", cost: 1500, stock: 20, quantity: 15, rarity: "high", demand: "high", price: null },
  { name: "Cotton T-Shirt", cost: 200,  stock: 150, quantity: 80, rarity: "low",    demand: "medium", price: null },
];

function Dashboard() {
  const navigate  = useNavigate();
  const location  = useLocation();

  // ── Products state (persisted in localStorage) ──────────────────────────
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("pp_products");
      return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
    } catch {
      return DEFAULT_PRODUCTS;
    }
  });

  // ── Add-product form ─────────────────────────────────────────────────────
  const [form, setForm] = useState({
    name: "", cost: "", stock: "", quantity: "",
    rarity: "medium", demand: "medium",
  });
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm]   = useState(false);

  // ── Persist products ─────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("pp_products", JSON.stringify(products));
  }, [products]);

  // ── Receive updated price from Pricing page ──────────────────────────────
  useEffect(() => {
    if (location.state?.updatedIndex !== undefined && location.state?.updatedPrice !== undefined) {
      setProducts((prev) => {
        const next = [...prev];
        next[location.state.updatedIndex] = {
          ...next[location.state.updatedIndex],
          price: location.state.updatedPrice,
        };
        return next;
      });
      // Clear state so it doesn't re-apply on re-render
      window.history.replaceState({}, "");
    }
  }, [location.state]);

  // ── Add product ──────────────────────────────────────────────────────────
  const handleAdd = () => {
    if (!form.name || !form.cost || !form.stock || !form.quantity) {
      setFormError("Please fill in all fields.");
      return;
    }
    setFormError("");
    setProducts((prev) => [
      ...prev,
      {
        name:     form.name,
        cost:     Number(form.cost),
        stock:    Number(form.stock),
        quantity: Number(form.quantity),
        rarity:   form.rarity,
        demand:   form.demand,
        price:    null,
      },
    ]);
    setForm({ name: "", cost: "", stock: "", quantity: "", rarity: "medium", demand: "medium" });
    setShowForm(false);
  };

  // ── Delete product ───────────────────────────────────────────────────────
  const handleDelete = (idx) => {
    setProducts((prev) => prev.filter((_, i) => i !== idx));
  };

  // ── Helpers ──────────────────────────────────────────────────────────────
  const user = (() => {
    try { return JSON.parse(localStorage.getItem("pp_user")); } catch { return null; }
  })();

  const pricedCount   = products.filter((p) => p.price !== null).length;
  const avgPrice      = pricedCount
    ? Math.round(products.filter((p) => p.price !== null).reduce((s, p) => s + p.price, 0) / pricedCount)
    : 0;

  const rarityColor = { low: "bg-green-100 text-green-700", medium: "bg-yellow-100 text-yellow-700", high: "bg-red-100 text-red-700" };
  const demandColor = { low: "bg-blue-100 text-blue-700",  medium: "bg-purple-100 text-purple-700", high: "bg-orange-100 text-orange-700" };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Navbar ── */}
      <nav className="bg-slate-900 text-white px-8 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
          <img src={logo} alt="Price Pulse" className="h-8 w-auto" />
          <span className="font-bold text-lg">Price Pulse</span>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <span className="text-slate-400 text-sm hidden md:block">
              {user.email}
            </span>
          )}
          <button
            onClick={() => { localStorage.removeItem("pp_user"); navigate("/login"); }}
            className="text-sm text-slate-400 hover:text-white transition"
          >
            Sign out
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Product Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">
              Manage your products and update prices with AI recommendations.
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500
                       text-white font-semibold rounded-xl transition-all shadow"
          >
            <span className="text-lg leading-none">+</span> Add Product
          </button>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Products",  value: products.length,  icon: "📦" },
            { label: "Prices Set",      value: pricedCount,      icon: "✅" },
            { label: "Avg. AI Price",   value: avgPrice ? `₹${avgPrice}` : "—", icon: "🤖" },
            { label: "Pending Pricing", value: products.length - pricedCount, icon: "⏳" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── Add Product Form ── */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 className="font-semibold text-slate-700 mb-4">New Product</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="number"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                placeholder="Manufacturing Cost (₹)"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
              />
              <input
                type="number"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                placeholder="Stock Level"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
              <input
                type="number"
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                placeholder="Quantity"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
              <select
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                value={form.rarity}
                onChange={(e) => setForm({ ...form, rarity: e.target.value })}
              >
                <option value="low">Low Rarity</option>
                <option value="medium">Medium Rarity</option>
                <option value="high">High Rarity</option>
              </select>
              <select
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                value={form.demand}
                onChange={(e) => setForm({ ...form, demand: e.target.value })}
              >
                <option value="low">Low Demand</option>
                <option value="medium">Medium Demand</option>
                <option value="high">High Demand</option>
              </select>
            </div>
            {formError && <p className="text-red-500 text-sm mt-3">{formError}</p>}
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleAdd}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition"
              >
                Add Product
              </button>
              <button
                onClick={() => { setShowForm(false); setFormError(""); }}
                className="px-6 py-2 border border-gray-200 rounded-lg text-slate-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ── Product Grid ── */}
        {products.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-5xl mb-4">📦</p>
            <p className="text-lg font-medium">No products yet</p>
            <p className="text-sm mt-1">Click "Add Product" to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-sm border border-gray-100
                           hover:shadow-md transition-all p-5 flex flex-col gap-3"
              >
                {/* Product name & price badge */}
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-slate-800 text-base leading-tight">{p.name}</h3>
                  {p.price !== null ? (
                    <span className="bg-green-100 text-green-700 text-sm font-bold px-3 py-1 rounded-full">
                      ₹{p.price}
                    </span>
                  ) : (
                    <span className="bg-gray-100 text-gray-500 text-xs px-3 py-1 rounded-full">
                      Not priced
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-xs text-slate-400 block">Cost</span>
                    <span className="font-semibold">₹{p.cost}</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-xs text-slate-400 block">Stock</span>
                    <span className="font-semibold">{p.stock}</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-xs text-slate-400 block">Quantity</span>
                    <span className="font-semibold">{p.quantity}</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-xs text-slate-400 block">Margin</span>
                    <span className="font-semibold text-green-600">
                      {p.price ? `${Math.round(((p.price - p.cost) / p.cost) * 100)}%` : "—"}
                    </span>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${rarityColor[p.rarity]}`}>
                    {p.rarity.charAt(0).toUpperCase() + p.rarity.slice(1)} Rarity
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${demandColor[p.demand]}`}>
                    {p.demand.charAt(0).toUpperCase() + p.demand.slice(1)} Demand
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-auto pt-2">
                  <button
                    onClick={() => navigate("/pricing", { state: { product: p, index: i } })}
                    className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 text-white
                               text-sm font-semibold rounded-lg transition"
                  >
                    {p.price !== null ? "Re-price" : "Get AI Price"}
                  </button>
                  <button
                    onClick={() => handleDelete(i)}
                    className="px-3 py-2 border border-red-200 text-red-400 hover:bg-red-50
                               rounded-lg text-sm transition"
                    aria-label="Delete product"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

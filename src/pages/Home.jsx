import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/pulse-logo.png";

function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: "🤖",
      title: "AI-Powered Pricing",
      desc: "Our Random Forest model analyses demand, rarity, stock and cost to recommend the optimal price.",
    },
    {
      icon: "📊",
      title: "Live Dashboard",
      desc: "Track all your products and their current prices in one place. Prices update instantly after each prediction.",
    },
    {
      icon: "⚡",
      title: "Instant Results",
      desc: "Get a recommended price in milliseconds. Apply it to your product with a single click.",
    },
    {
      icon: "📦",
      title: "Multi-Product Support",
      desc: "Manage an unlimited number of products. Each product keeps its own pricing history.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900 text-white">

      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Price Pulse" className="h-10 w-auto" />
          <span className="text-xl font-bold tracking-tight">Price Pulse</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 rounded-lg border border-cyan-400 text-cyan-400
                       hover:bg-cyan-400 hover:text-slate-900 transition-all font-medium"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-5 py-2 rounded-lg bg-cyan-500 text-slate-900
                       hover:bg-cyan-400 transition-all font-semibold"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="flex flex-col items-center text-center px-6 pt-24 pb-20">
        <span className="text-sm font-semibold tracking-widest text-cyan-400 uppercase mb-4">
          Dynamic Pricing Platform
        </span>
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight max-w-3xl">
          Price Smarter,{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
            Sell Better
          </span>
        </h1>
        <p className="mt-6 text-lg text-slate-300 max-w-xl">
          Price Pulse uses a trained machine-learning model to recommend the
          perfect price for every product — based on demand, rarity, stock
          levels, and manufacturing cost.
        </p>
        <div className="flex gap-4 mt-10">
          <button
            onClick={() => navigate("/dashboard")}
            className="px-8 py-3 bg-cyan-500 text-slate-900 font-bold rounded-xl
                       hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/30"
          >
            Open Dashboard →
          </button>
          <button
            onClick={() => navigate("/login")}
            className="px-8 py-3 border border-white/20 rounded-xl hover:bg-white/10
                       transition-all font-medium"
          >
            Sign In
          </button>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="flex justify-center gap-12 py-10 border-y border-white/10 bg-white/5">
        {[
          { value: "98.7%", label: "Model Accuracy (R²)" },
          { value: "< 1s",  label: "Prediction Time" },
          { value: "918+",  label: "Products Trained On" },
          { value: "3",     label: "Pricing Parameters" },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-3xl font-extrabold text-cyan-400">{s.value}</p>
            <p className="text-sm text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </section>

      {/* ── Features ── */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything you need to price with confidence
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-white/5 border border-white/10 rounded-2xl p-6
                         hover:bg-white/10 transition-all"
            >
              <span className="text-3xl">{f.icon}</span>
              <h3 className="text-lg font-semibold mt-3 mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="text-center py-20 px-6">
        <h2 className="text-3xl font-bold mb-4">Ready to optimise your pricing?</h2>
        <p className="text-slate-400 mb-8">
          Add your products, set the parameters, and let the AI do the rest.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-teal-400
                     text-slate-900 font-bold rounded-xl text-lg
                     hover:opacity-90 transition-all shadow-xl shadow-cyan-500/20"
        >
          Start Now — It's Free
        </button>
      </section>

      {/* ── Footer ── */}
      <footer className="text-center py-6 text-slate-500 text-sm border-t border-white/10">
        © {new Date().getFullYear()} Price Pulse · Built with React + Flask + Random Forest ML
      </footer>
    </div>
  );
}

export default Home;

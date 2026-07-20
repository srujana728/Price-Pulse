import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/pulse-logo.png";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // Simple demo auth — replace with real auth if needed
    if (email && password.length >= 4) {
      localStorage.setItem("pp_user", JSON.stringify({ email }));
      navigate("/dashboard");
    } else {
      setError("Enter a valid email and a password of at least 4 characters.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center
                    bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900">

      <div className="bg-white/10 backdrop-blur-md border border-white/20
                      rounded-2xl shadow-2xl p-10 w-full max-w-md text-white">

        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img src={logo} alt="Price Pulse" className="h-14 w-auto" />
        </div>

        <h1 className="text-2xl font-bold text-center mb-1">Welcome back</h1>
        <p className="text-center text-slate-400 text-sm mb-8">
          Sign in to your Price Pulse account
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5
                         text-white placeholder-slate-500 focus:outline-none
                         focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5
                         text-white placeholder-slate-500 focus:outline-none
                         focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20
                          rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-900
                       font-bold rounded-lg transition-all mt-2"
          >
            Sign In
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm mt-6">
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/dashboard")}
            className="text-cyan-400 hover:underline font-medium"
          >
            Continue as guest
          </button>
        </p>

        <button
          onClick={() => navigate("/")}
          className="mt-4 w-full text-center text-slate-500 text-sm hover:text-slate-300 transition"
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default Login;

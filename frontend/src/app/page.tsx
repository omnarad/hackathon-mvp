"use client";

import React, { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://hackathon-mvp.onrender.com";

export default function Home() {
  const [formData, setFormData] = useState({ age: "", income: "" });
  const [prediction, setPrediction] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const response = await fetch(`${API_URL}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: parseFloat(formData.age),
          income: parseFloat(formData.income),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get prediction from server");
      }

      const result = await response.json();
      if (result.status === "success") {
        setPrediction(result.prediction);
      } else {
        throw new Error("Invalid server response format");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8 flex flex-col items-center justify-center">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl max-w-md w-full border border-slate-700">
        <h1 className="text-2xl font-bold mb-6 text-center text-blue-400">
          My Hackathon Dashboard
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">Age</label>
            <input
              type="number"
              required
              className="w-full p-2.5 rounded bg-slate-700 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">Income</label>
            <input
              type="number"
              required
              className="w-full p-2.5 rounded bg-slate-700 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
              value={formData.income}
              onChange={(e) => setFormData({ ...formData, income: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 font-semibold rounded transition duration-200 disabled:opacity-50"
          >
            {loading ? "Calculating..." : "Run ML Prediction"}
          </button>
        </form>

        {prediction !== null && (
          <div className="mt-6 p-4 bg-green-900/40 border border-green-500 rounded text-center">
            <h2 className="text-sm font-semibold text-green-400 uppercase tracking-wider">AI Result</h2>
            <p className="text-3xl font-bold mt-1 text-green-300">{prediction}</p>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-900/40 border border-red-500 rounded text-center text-red-400 text-sm">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

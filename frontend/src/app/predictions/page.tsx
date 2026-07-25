"use client";

import { useState } from "react";
import {
  TrendingUp,
  Sparkles,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Sliders,
} from "lucide-react";

export default function PredictionsPage() {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<null | {
    class: string;
    confidence: number;
    latency: string;
    featuresProcessed: number;
  }>(null);

  const [formData, setFormData] = useState({
    feature1: "42.5",
    feature2: "128.0",
    category: "Option A",
  });

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call to FastAPI server on port 8000
    try {
      // Future live fetch:
      // const res = await fetch("http://localhost:8000/predict", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(formData),
      // });
      // const data = await res.json();

      await new Promise((resolve) => setTimeout(resolve, 800));

      setPrediction({
        class: "High-Confidence Positive (Class 1)",
        confidence: 97.8,
        latency: "19 ms",
        featuresProcessed: 3,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="border-b border-slate-800/80 pb-5">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-purple-400" />
          Model Inference & Predictions
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Submit feature parameters to receive real-time predictions from the FastAPI machine learning service.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Prediction Input Form */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">Input Parameters</h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">POST /predict</span>
          </div>

          <form onSubmit={handlePredict} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Feature Parameter 1
                </label>
                <input
                  type="text"
                  value={formData.feature1}
                  onChange={(e) =>
                    setFormData({ ...formData, feature1: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 text-sm outline-none transition-colors"
                  placeholder="Enter numeric value..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Feature Parameter 2
                </label>
                <input
                  type="text"
                  value={formData.feature2}
                  onChange={(e) =>
                    setFormData({ ...formData, feature2: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 text-sm outline-none transition-colors"
                  placeholder="Enter numeric value..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Category / Segment Selection
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 text-sm outline-none transition-colors"
              >
                <option value="Option A">Option A - Primary Model Path</option>
                <option value="Option B">Option B - Alternate Model Path</option>
                <option value="Option C">Option C - Ensemble Model Path</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.01] disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Running Inference...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit for Prediction
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Results Display */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-400" />
                <h2 className="text-lg font-bold text-white">Model Output</h2>
              </div>
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready
              </span>
            </div>

            {prediction ? (
              <div className="space-y-5 animate-fadeIn">
                <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    Predicted Classification
                  </span>
                  <h3 className="text-xl font-bold text-white leading-tight">
                    {prediction.class}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
                    <p className="text-xs text-slate-400 font-medium">Confidence Score</p>
                    <p className="text-lg font-bold text-emerald-400 mt-1">
                      {prediction.confidence}%
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
                    <p className="text-xs text-slate-400 font-medium">Latency</p>
                    <p className="text-lg font-bold text-indigo-300 mt-1">
                      {prediction.latency}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-6 bg-slate-950/40 rounded-xl border border-dashed border-slate-800 space-y-3">
                <div className="p-3 rounded-full bg-slate-900 text-slate-500">
                  <Sparkles className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-400">
                  Fill out the parameters and click &quot;Submit for Prediction&quot; to test model inference.
                </p>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60 flex items-start gap-2.5 text-xs text-slate-400">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Endpoints map directly to FastAPI backend (`http://localhost:8000/predict`).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

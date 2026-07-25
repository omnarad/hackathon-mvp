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
  const [prediction, setPrediction] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    feature1: "42.5",
    feature2: "128.0",
    category: "Option A",
  });

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);
    setError(null);
    setLatencyMs(null);

    const t0 = performance.now();
    try {
      const res = await fetch("http://localhost:8000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: {
            feature1: Number(formData.feature1),
            feature2: Number(formData.feature2),
            category: formData.category,
          },
        }),
      });

      const elapsed = Math.round(performance.now() - t0);
      setLatencyMs(elapsed);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(
          (body as { detail?: string }).detail ??
            `HTTP ${res.status} — ${res.statusText}`
        );
      } else {
        const json = await res.json();
        setPrediction(json.prediction);
      }
    } catch (err: unknown) {
      setLatencyMs(Math.round(performance.now() - t0));
      setError(
        err instanceof Error
          ? err.message
          : "Network error — is the FastAPI server running on port 8000?"
      );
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
          Model Inference &amp; Predictions
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Submit feature parameters to receive real-time predictions from the
          FastAPI machine learning service.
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
            <span className="text-xs text-slate-400 font-mono">
              POST /api/predict
            </span>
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
                <option value="Option A">Option A — Primary Model Path</option>
                <option value="Option B">Option B — Alternate Model Path</option>
                <option value="Option C">Option C — Ensemble Model Path</option>
              </select>
            </div>

            <button
              id="predictions-predict-btn"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.01] disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Running Inference…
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

            {/* Empty state */}
            {!prediction && !error && !loading && (
              <div className="h-48 flex flex-col items-center justify-center text-center p-6 bg-slate-950/40 rounded-xl border border-dashed border-slate-800 space-y-3">
                <div className="p-3 rounded-full bg-slate-900 text-slate-500">
                  <Sparkles className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-400">
                  Fill out the parameters and click &quot;Submit for
                  Prediction&quot; to test model inference.
                </p>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="h-48 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                <p className="text-xs text-slate-400">
                  Contacting FastAPI backend…
                </p>
              </div>
            )}

            {/* Error */}
            {error && !loading && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-950/40 border border-rose-500/30">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-rose-300">
                      Request failed
                    </p>
                    <p className="text-xs text-rose-400/80 mt-1 font-mono break-all">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Success */}
            {prediction !== null && !loading && (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-400">
                <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    Predicted Classification
                  </span>
                  <h3 className="text-2xl font-bold text-white leading-tight break-all">
                    {typeof prediction === "object"
                      ? JSON.stringify(prediction, null, 2)
                      : String(prediction)}
                  </h3>
                </div>

                {latencyMs !== null && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
                      <p className="text-xs text-slate-400 font-medium">
                        Latency
                      </p>
                      <p className="text-lg font-bold text-indigo-300 mt-1">
                        {latencyMs} ms
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
                      <p className="text-xs text-slate-400 font-medium">
                        Result type
                      </p>
                      <p className="text-lg font-bold text-emerald-400 mt-1 font-mono">
                        {typeof prediction}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60 flex items-start gap-2.5 text-xs text-slate-400">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Endpoint:{" "}
              <code className="text-indigo-300">
                http://localhost:8000/api/predict
              </code>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

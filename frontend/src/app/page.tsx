"use client";

import { useState } from "react";
import {
  Sparkles,
  Send,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  PlusCircle,
  Trash2,
  Cpu,
  Zap,
  Activity,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface Field {
  id: number;
  key: string;
  value: string;
}

type PredictionResult =
  | { ok: true; prediction: unknown }
  | { ok: false; error: string };

// ─────────────────────────────────────────────────────────────────────────────
// Helper — parse value (number if possible, else string)
// ─────────────────────────────────────────────────────────────────────────────
function parseValue(raw: string): string | number {
  const num = Number(raw);
  return raw.trim() !== "" && !isNaN(num) ? num : raw;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

let nextId = 3;

export default function HomePage() {
  const [fields, setFields] = useState<Field[]>([
    { id: 1, key: "feature_1", value: "" },
    { id: 2, key: "feature_2", value: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  // ── Field helpers ──────────────────────────────────────────────────────────

  const addField = () => {
    setFields((prev) => [
      ...prev,
      { id: nextId++, key: `feature_${nextId - 1}`, value: "" },
    ]);
  };

  const removeField = (id: number) =>
    setFields((prev) => prev.filter((f) => f.id !== id));

  const updateField = (id: number, prop: "key" | "value", val: string) =>
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [prop]: val } : f))
    );

  // ── Submit ─────────────────────────────────────────────────────────────────

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setLatencyMs(null);

    const payload: Record<string, string | number> = {};
    for (const f of fields) {
      if (f.key.trim()) payload[f.key.trim()] = parseValue(f.value);
    }

    const t0 = performance.now();
    try {
      const res = await fetch("https://hackathon-mvp.onrender.com/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: payload }),
      });

      const elapsed = Math.round(performance.now() - t0);
      setLatencyMs(elapsed);

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        setResult({
          ok: false,
          error:
            (errBody as { detail?: string }).detail ??
            `HTTP ${res.status} — ${res.statusText}`,
        });
      } else {
        const json = await res.json();
        setResult({ ok: true, prediction: json.prediction });
      }
    } catch (err: unknown) {
      setLatencyMs(Math.round(performance.now() - t0));
      setResult({
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Network error — is the FastAPI server running?",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8">
      {/* ── Hero header ──────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/20 p-6 md:p-10 backdrop-blur-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-4">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            Live AI Inference Engine
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
            Predict with{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
              Nexus AI
            </span>
          </h1>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Enter your metric values below and hit{" "}
            <span className="text-indigo-300 font-semibold">Predict</span> to
            send them directly to the FastAPI model running on port&nbsp;8000.
          </p>
        </div>

        {/* Ambient glow */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 w-64 h-64 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* ── Two-column layout ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ── Input form ──────────────────────────────────────────────────── */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden">
          {/* Card header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/40">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white leading-tight">
                  Input Metrics
                </h2>
                <p className="text-xs text-slate-400">
                  Key → value pairs sent as JSON
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-500 font-mono bg-slate-950/60 px-2 py-1 rounded-lg border border-slate-800">
              POST /api/predict
            </span>
          </div>

          <form onSubmit={handlePredict} className="p-6 space-y-4">
            {/* Dynamic field list */}
            <div className="space-y-3">
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  className="group flex items-center gap-3 p-1 rounded-xl border border-slate-800/60 bg-slate-950/40 hover:border-slate-700/60 transition-colors"
                >
                  {/* Field index badge */}
                  <span className="shrink-0 w-7 h-7 flex items-center justify-center text-xs font-bold text-slate-500 bg-slate-900 rounded-lg ml-1">
                    {idx + 1}
                  </span>

                  {/* Key input */}
                  <input
                    type="text"
                    aria-label={`Field ${idx + 1} key`}
                    value={field.key}
                    onChange={(e) =>
                      updateField(field.id, "key", e.target.value)
                    }
                    placeholder="field_name"
                    className="w-36 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 text-slate-200 text-sm font-mono outline-none transition-colors placeholder:text-slate-600"
                  />

                  <span className="text-slate-600 font-mono text-sm shrink-0">
                    :
                  </span>

                  {/* Value input */}
                  <input
                    type="text"
                    aria-label={`Field ${idx + 1} value`}
                    value={field.value}
                    onChange={(e) =>
                      updateField(field.id, "value", e.target.value)
                    }
                    placeholder="42.0"
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 text-slate-200 text-sm outline-none transition-colors placeholder:text-slate-600"
                  />

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={() => removeField(field.id)}
                    disabled={fields.length === 1}
                    className="shrink-0 mr-1 p-1.5 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add field */}
            <button
              type="button"
              onClick={addField}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/5 border border-dashed border-slate-800 hover:border-indigo-500/40 text-xs font-semibold transition-all w-full justify-center"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add metric field
            </button>

            {/* Payload preview */}
            <div className="rounded-xl bg-slate-950/60 border border-slate-800/60 p-3 overflow-x-auto">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Payload preview
              </p>
              <pre className="text-xs text-emerald-400 font-mono leading-relaxed whitespace-pre-wrap break-all">
                {JSON.stringify(
                  {
                    data: Object.fromEntries(
                      fields
                        .filter((f) => f.key.trim())
                        .map((f) => [f.key.trim(), parseValue(f.value)])
                    ),
                  },
                  null,
                  2
                )}
              </pre>
            </div>

            {/* Submit */}
            <button
              id="predict-btn"
              type="submit"
              disabled={loading || fields.every((f) => !f.key.trim())}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl
                bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600
                hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500
                text-white font-bold text-sm tracking-wide
                shadow-lg shadow-indigo-600/30
                transition-all hover:scale-[1.01] hover:shadow-indigo-600/50
                disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100
                cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Running inference…
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Predict
                </>
              )}
            </button>
          </form>
        </div>

        {/* ── Result card ─────────────────────────────────────────────────── */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden min-h-[420px] flex flex-col">
          {/* Card header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/40">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Cpu className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-white">Model Output</h2>
            </div>

            {latencyMs !== null && (
              <span className="text-xs font-mono text-slate-400 bg-slate-950/60 px-2 py-1 rounded-lg border border-slate-800">
                {latencyMs} ms
              </span>
            )}
          </div>

          {/* Body */}
          <div className="flex-1 p-6 flex flex-col justify-center">
            {!result && !loading && (
              /* Empty state */
              <div className="flex flex-col items-center justify-center text-center space-y-4 py-8">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-xl animate-pulse" />
                  <div className="relative p-4 rounded-full bg-slate-900 border border-slate-800">
                    <Sparkles className="w-8 h-8 text-indigo-400" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">
                    No prediction yet
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-[220px] mx-auto">
                    Fill in your metrics and click{" "}
                    <span className="text-indigo-400 font-medium">Predict</span>{" "}
                    to run inference
                  </p>
                </div>
              </div>
            )}

            {loading && (
              /* Loading state */
              <div className="flex flex-col items-center justify-center text-center space-y-4 py-8">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                  <div className="absolute inset-2 rounded-full border border-purple-500/10 border-t-purple-400 animate-spin animation-delay-150" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">
                    Sending to FastAPI…
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    POST http://localhost:8000/api/predict
                  </p>
                </div>
              </div>
            )}

            {result && !loading && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {result.ok ? (
                  <>
                    {/* Success */}
                    <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      Prediction received
                    </div>

                    {/* Main result box */}
                    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/80 via-purple-950/60 to-slate-950 p-5">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

                      <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-2">
                        Predicted Value
                      </p>

                      <p className="text-4xl font-extrabold text-white tracking-tight break-all leading-tight">
                        {typeof result.prediction === "object"
                          ? JSON.stringify(result.prediction, null, 2)
                          : String(result.prediction)}
                      </p>

                      <p className="text-xs text-slate-500 mt-3 font-mono">
                        raw type:{" "}
                        <span className="text-slate-400">
                          {typeof result.prediction}
                        </span>
                      </p>
                    </div>

                    {/* Raw JSON */}
                    <div className="rounded-xl bg-slate-950/60 border border-slate-800/60 p-3 overflow-x-auto">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                        Full JSON response
                      </p>
                      <pre className="text-xs text-slate-300 font-mono leading-relaxed">
                        {JSON.stringify(
                          { prediction: result.prediction },
                          null,
                          2
                        )}
                      </pre>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Error */}
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30">
                      <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-rose-300">
                          Request failed
                        </p>
                        <p className="text-xs text-rose-400/80 mt-1 font-mono break-all">
                          {result.error}
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs text-slate-400 space-y-1">
                      <p className="font-semibold text-slate-300">
                        Troubleshooting checklist:
                      </p>
                      <ul className="space-y-1 list-disc list-inside">
                        <li>
                          Is{" "}
                          <code className="text-indigo-300">
                            uvicorn main:app
                          </code>{" "}
                          running on port&nbsp;8000?
                        </li>
                        <li>
                          Does{" "}
                          <code className="text-indigo-300">model.pkl</code>{" "}
                          exist in the backend folder?
                        </li>
                        <li>Check the FastAPI terminal for stack traces.</li>
                      </ul>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Footer hint */}
          {!loading && (
            <div className="px-6 pb-4">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/30 text-xs text-indigo-400">
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                Results update instantly after each prediction — no page reload
                needed.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import {
  BarChart3,
  TrendingUp,
  PieChart,
  Filter,
  Download,
  Calendar,
  Layers,
  ArrowUpRight,
} from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-400" />
            Analytics Overview
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Explore system performance, metric distributions, and temporal trends.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors">
            <Calendar className="w-4 h-4 text-indigo-400" />
            Last 30 Days
          </button>
          <button className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors">
            <Filter className="w-4 h-4 text-slate-400" />
            Filter
          </button>
          <button className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-md shadow-indigo-600/20">
            <Download className="w-4 h-4" />
            Export Data
          </button>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Visualization Box */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Inference Throughput</h2>
              <p className="text-xs text-slate-400">Hourly API calls processed by FastAPI backend</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Successful
              </span>
              <span className="flex items-center gap-1.5 text-slate-500">
                <span className="h-2 w-2 rounded-full bg-slate-600" />
                Cached
              </span>
            </div>
          </div>

          {/* Styled Bar Chart Graphic Placeholder */}
          <div className="h-64 flex items-end justify-between gap-2 pt-8 pb-2 px-4 bg-slate-950/60 rounded-xl border border-slate-800/60">
            {[65, 45, 78, 52, 90, 85, 95, 70, 88, 100, 75, 92].map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div
                  style={{ height: `${val}%` }}
                  className="w-full rounded-t-md bg-gradient-to-t from-indigo-600 to-purple-500 group-hover:from-indigo-500 group-hover:to-pink-400 transition-all duration-300 shadow-md shadow-indigo-500/10 relative"
                >
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-1.5 rounded font-mono transition-opacity pointer-events-none whitespace-nowrap z-10">
                    {val * 12} reqs
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  {i + 1}h
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <p className="text-xs text-slate-400 font-medium">Peak Rate</p>
              <p className="text-lg font-bold text-white mt-1">1,200 / min</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <p className="text-xs text-slate-400 font-medium">Avg Latency</p>
              <p className="text-lg font-bold text-emerald-400 mt-1">18.2 ms</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <p className="text-xs text-slate-400 font-medium">Error Rate</p>
              <p className="text-lg font-bold text-slate-300 mt-1">0.02%</p>
            </div>
          </div>
        </div>

        {/* Feature Distribution / Segment Analysis */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Model Distribution</h2>
            <PieChart className="w-5 h-5 text-indigo-400" />
          </div>

          <div className="space-y-4">
            {[
              { label: "Class A Predictions", percent: 45, color: "bg-indigo-500" },
              { label: "Class B Predictions", percent: 30, color: "bg-purple-500" },
              { label: "Class C Predictions", percent: 15, color: "bg-pink-500" },
              { label: "Anomalies / Edge Cases", percent: 10, color: "bg-amber-500" },
            ].map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{item.label}</span>
                  <span className="text-slate-400 font-mono">{item.percent}%</span>
                </div>
                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all duration-500`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
              <Layers className="w-4 h-4" />
              Dataset Insights
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Model confidence scores remain optimal (&gt;95%) across all feature distributions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import {
  TrendingUp,
  BarChart3,
  Activity,
  Zap,
  ArrowUpRight,
  Database,
  Server,
  Layers,
} from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/20 p-6 md:p-8 backdrop-blur-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-4">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            Hackathon MVP System Ready
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">Nexus AI</span>
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
            Real-time analytics and predictive engine powered by FastAPI backend on port 8000.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/predictions"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
            >
              <TrendingUp className="w-4 h-4" />
              Generate Prediction
            </Link>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              View Analytics
            </Link>
          </div>
        </div>
        
        {/* Glowing Ambient Backdrop Accent */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Total Inferences",
            value: "14,892",
            change: "+18.4%",
            isPositive: true,
            icon: Activity,
            color: "from-blue-500 to-cyan-500",
          },
          {
            title: "Model Accuracy",
            value: "96.4%",
            change: "+2.1%",
            isPositive: true,
            icon: Zap,
            color: "from-indigo-500 to-purple-500",
          },
          {
            title: "FastAPI Latency",
            value: "24 ms",
            change: "-4.2 ms",
            isPositive: true,
            icon: Server,
            color: "from-emerald-500 to-teal-500",
          },
          {
            title: "Dataset Records",
            value: "1.2M",
            change: "+85K this week",
            isPositive: true,
            icon: Database,
            color: "from-pink-500 to-rose-500",
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-200 shadow-md hover:shadow-indigo-500/5 group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400">
                  {stat.title}
                </span>
                <div
                  className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md transition-transform group-hover:scale-110`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {stat.value}
                </h3>
                <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5">
                  <ArrowUpRight className="w-3 h-3" />
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overview Cards & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Backend Status Card */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">System Architecture & Pipeline</h2>
              <p className="text-xs text-slate-400">Full-stack FastAPI + Next.js App Router</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Connected (Port 8000)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60">
              <div className="flex items-center gap-2 text-indigo-400 mb-2">
                <Layers className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Frontend</span>
              </div>
              <p className="text-sm font-semibold text-slate-200">Next.js 15 (TS)</p>
              <p className="text-xs text-slate-500 mt-1">App Router + Tailwind CSS</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60">
              <div className="flex items-center gap-2 text-purple-400 mb-2">
                <Server className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Backend API</span>
              </div>
              <p className="text-sm font-semibold text-slate-200">FastAPI (Python)</p>
              <p className="text-xs text-slate-500 mt-1">http://localhost:8000</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60">
              <div className="flex items-center gap-2 text-pink-400 mb-2">
                <Database className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">ML Model</span>
              </div>
              <p className="text-sm font-semibold text-slate-200">Predictive Engine</p>
              <p className="text-xs text-slate-500 mt-1">JSON POST Communication</p>
            </div>
          </div>
        </div>

        {/* Quick Links Card */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white mb-1">Quick Navigation</h2>
            <p className="text-xs text-slate-400 mb-4">Select a module to view details</p>

            <div className="space-y-2">
              <Link
                href="/analytics"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/60 text-slate-200 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Analytics</p>
                    <p className="text-[11px] text-slate-400">Data distributions & metrics</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
              </Link>

              <Link
                href="/predictions"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/60 text-slate-200 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Predictions</p>
                    <p className="text-[11px] text-slate-400">Model inference generator</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
              </Link>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-xs text-indigo-300">
            💡 Ready for live API integration with FastAPI backend on port 8000.
          </div>
        </div>
      </div>
    </div>
  );
}

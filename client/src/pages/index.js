import Link from 'next/link';
import { Sparkles, Activity, GitFork, ArrowRight, CheckCircle2, Play, Zap, Cpu, Server, Lock, Sun, Moon } from 'lucide-react';
import useThemeStore from '../store/themeStore';

export default function HomePage() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-cyan-500 selection:text-slate-950 font-sans transition-colors duration-200">
      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-cyan-600/10 dark:from-cyan-600/20 to-violet-600/10 dark:to-violet-600/20 blur-[140px]" />
      </div>

      {/* Top Navbar */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 border-b border-slate-200 dark:border-slate-800/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 font-bold">
            <Activity className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Agentflow <span className="rounded bg-cyan-500/10 border border-cyan-500/30 px-1.5 py-0.5 text-xs text-cyan-600 dark:text-cyan-400 font-mono">AI</span>
          </span>
        </div>

        <nav className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40 transition shadow-sm"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
          </button>
          <Link
            href="/login"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-700 transition"
          >
            Operator Sign In
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-cyan-300 transition"
          >
            Get Started Free
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 backdrop-blur-md mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Next-Gen AI Operations Platform
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl sm:leading-[1.15]">
            Turn natural language into{' '}
            <span className="bg-gradient-to-r from-cyan-600 via-teal-500 to-violet-600 dark:from-cyan-400 dark:via-teal-300 dark:to-violet-400 bg-clip-text text-transparent">
              executable visual workflows
            </span>
          </h1>

          <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Describe any enterprise automation in plain English. Watch our multi-agent orchestration engine materialize a visual graph, execute across Gmail, Slack, Discord, and Google Sheets, and stream live timeline events.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/workflows/builder"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-6 py-3.5 text-base font-bold text-slate-950 shadow-xl shadow-cyan-500/25 hover:from-cyan-400 hover:to-cyan-300 transition"
            >
              <Sparkles className="h-5 w-5" /> Generate Workflow via AI <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 px-6 py-3.5 text-base font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Play className="h-4 w-4 text-cyan-600 dark:text-cyan-400" /> View Operator Dashboard
            </Link>
          </div>
        </div>

        {/* Multi-Agent Architecture Showcase */}
        <section className="mt-20 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 shadow-2xl backdrop-blur-xl transition-colors">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-6 mb-8">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">Fixed Cooperating Agent Chain</span>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">5-Agent Resilient Orchestration Engine</h2>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-950 px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> LangGraph Substrate Ready
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            {[
              { title: 'Planner Agent', role: 'Topology & Confidence', desc: 'Computes step dependency order and emits execution confidence score.', color: 'text-cyan-600 dark:text-cyan-400 border-cyan-500/30 bg-cyan-500/10', icon: Cpu },
              { title: 'Execution Agent', role: 'Runtime Integrations', desc: 'Executes nodes across Gmail, Slack, Discord, Google Sheets, or AI.', color: 'text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/10', icon: Play },
              { title: 'Validation Agent', role: 'Schema Integrity', desc: 'Verifies required output fields and ensures payload correctness.', color: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10', icon: CheckCircle2 },
              { title: 'Recovery Agent', role: 'Retry & Escalation', desc: 'Classifies failure category and runs exponential backoff or escalation.', color: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10', icon: Zap },
              { title: 'Monitoring Agent', role: 'Live Timeline Stream', desc: 'Streams granular agent events via Socket.IO directly to the browser.', color: 'text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10', icon: Server },
            ].map((agent, i) => {
              const Icon = agent.icon;
              return (
                <div key={agent.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 p-5 flex flex-col justify-between hover:border-slate-400 dark:hover:border-slate-700 transition shadow-sm">
                  <div>
                    <div className={`inline-flex rounded-xl p-2.5 border ${agent.color} mb-4`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{agent.title}</h3>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">0{i + 1}</span>
                    </div>
                    <p className="text-[11px] font-medium text-cyan-600 dark:text-cyan-300/80 uppercase tracking-wider mb-2">{agent.role}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{agent.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6 shadow-md shadow-slate-200/50 dark:shadow-none">
            <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/20 p-3 text-cyan-600 dark:text-cyan-400 w-fit mb-4">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Prompt-to-Graph Generation</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              3-tier fallback generation: OpenRouter primary, Google Gemini fallback, and an intelligent deterministic rule builder.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6 shadow-md shadow-slate-200/50 dark:shadow-none">
            <div className="rounded-xl bg-violet-500/10 border border-violet-500/20 p-3 text-violet-600 dark:text-violet-400 w-fit mb-4">
              <GitFork className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Interactive React Flow Canvas</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Drag-from-palette node creation, animated connecting edges, minimap, and right-hand live step configuration panel.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6 shadow-md shadow-slate-200/50 dark:shadow-none">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-emerald-600 dark:text-emerald-400 w-fit mb-4">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Encrypted OAuth Integrations</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Gmail, Slack, Discord, and Google Sheets integrations with AES-256 encrypted tokens at rest and explicit failure handling.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

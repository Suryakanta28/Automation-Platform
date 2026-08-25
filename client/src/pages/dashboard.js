import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, Play, Plus, GitFork, ArrowRight, CheckCircle2, Clock, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';
import AppShell from '../components/AppShell/AppShell';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import MetricGrid from '../components/MetricGrid/MetricGrid';
import api from '../services/api';

export default function DashboardPage() {
  const [data, setData] = useState({
    metrics: {
      workflowsCount: 0,
      activeWorkflowsCount: 0,
      executionsCount: 0,
      successRate: '100%',
      failedCount: 0,
    },
    recentExecutions: [],
  });
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningExecutionId, setRunningExecutionId] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, wfRes] = await Promise.all([
        api.get('/workflows/dashboard'),
        api.get('/workflows?limit=5'),
      ]);
      setData(statsRes.data);
      setWorkflows(wfRes.data.items || []);
    } catch (err) {
      console.warn('Dashboard fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleQuickExecute = async (workflowId) => {
    try {
      setRunningExecutionId(workflowId);
      const res = await api.post(`/workflows/${workflowId}/execute`, {
        inputs: { triggeredVia: 'dashboard_quick_action', timestamp: new Date().toISOString() },
      });
      fetchDashboardData();
    } catch (err) {
      alert(`Execution trigger failed: ${err.message}`);
    } finally {
      setRunningExecutionId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Completed</span>;
      case 'RUNNING':
        return <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 animate-pulse"><RefreshCw className="h-3 w-3 animate-spin" /> Running</span>;
      case 'FAILED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/30 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400"><XCircle className="h-3 w-3" /> Failed</span>;
      case 'RETRYING':
        return <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400"><AlertTriangle className="h-3 w-3" /> Retrying</span>;
      default:
        return <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">{status}</span>;
    }
  };

  return (
    <ProtectedRoute>
      <AppShell
        pageTitle="Dashboard"
        actionButton={
          <div className="flex items-center gap-2">
            <Link
              href="/workflows/builder"
              className="flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" /> Prompt to Workflow
            </Link>
            <Link
              href="/workflows"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition"
            >
              <Plus className="h-3.5 w-3.5" /> New Automation
            </Link>
          </div>
        }
      >
        <div className="space-y-8">
          {/* Header Metric Grid */}
          <MetricGrid metrics={data.metrics} />

          {/* Grid Layout: Active Workflows & Live Execution Feed */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Active Workflows Panel (7 cols) */}
            <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 shadow-xl shadow-slate-200/40 dark:shadow-none backdrop-blur-xl transition-colors">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Automations</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Configured multi-agent workflow pipelines</p>
                </div>
                <Link
                  href="/workflows"
                  className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 flex items-center gap-1"
                >
                  View all ({workflows.length}) <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="py-12 text-center text-xs text-slate-400 animate-pulse">Loading workflows...</div>
              ) : workflows.length === 0 ? (
                <div className="py-12 text-center text-slate-400 dark:text-slate-500">
                  <GitFork className="mx-auto h-8 w-8 mb-2 opacity-30" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-400">No workflows created yet</p>
                  <Link
                    href="/workflows/builder"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 text-xs text-cyan-700 dark:text-cyan-300 font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Generate with AI
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {workflows.map((wf) => {
                    const id = wf._id || wf.id;
                    const isExecuting = runningExecutionId === id;
                    return (
                      <div
                        key={id}
                        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/60 p-4 transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-950/90"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Link href={`/workflows/${id}`} className="font-bold text-sm text-slate-800 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-300 truncate">
                              {wf.name}
                            </Link>
                            <span className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-400">
                              v{wf.version || 1}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{wf.description || 'No description provided.'}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {(wf.tags || []).map((t) => (
                              <span key={t} className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-[10px] font-medium text-cyan-700 dark:text-cyan-300">
                                #{t}
                              </span>
                            ))}
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-1">
                              {(wf.nodes || []).length} steps
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleQuickExecute(id)}
                            disabled={isExecuting}
                            className="flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-60 transition"
                          >
                            <Play className="h-3 w-3" /> {isExecuting ? 'Starting...' : 'Run'}
                          </button>
                          <Link
                            href={`/workflows/${id}`}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                          >
                            Edit
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Recent Execution Activity (5 cols) */}
            <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 shadow-xl shadow-slate-200/40 dark:shadow-none backdrop-blur-xl transition-colors">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Runs</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Live multi-agent execution audit</p>
                </div>
                <Link
                  href="/executions"
                  className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 flex items-center gap-1"
                >
                  History <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.recentExecutions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 dark:text-slate-500">
                  <Clock className="mx-auto h-8 w-8 mb-2 opacity-30" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-400">No execution runs yet</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Trigger an automation above to see agent logs.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.recentExecutions.map((exec) => {
                    const execId = exec._id || exec.id;
                    return (
                      <Link
                        key={execId}
                        href={`/executions/${execId}`}
                        className="block rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/60 p-4 transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-950/90"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                            {exec.workflowSnapshot?.name || 'Automation Run'}
                          </span>
                          {getStatusBadge(exec.status)}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Duration: {exec.duration ? `${(exec.duration / 1000).toFixed(2)}s` : 'active'}</span>
                          <span className="font-mono text-cyan-600 dark:text-cyan-400">Timeline &rarr;</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

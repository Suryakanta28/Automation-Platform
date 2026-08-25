import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  PlayCircle,
  PauseCircle,
  StopCircle,
  RefreshCw,
  ArrowLeft,
  Terminal,
  XCircle,
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import api from '../../services/api';
import { joinExecutionRoom, subscribeToExecutionEvents } from '../../services/socket';

export default function ExecutionDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [execution, setExecution] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const timelineEndRef = useRef(null);

  const fetchExecutionAndTimeline = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [execRes, timelineRes] = await Promise.all([
        api.get(`/executions/${id}`),
        api.get(`/executions/${id}/timeline`),
      ]);
      setExecution(execRes.data);
      setLogs(timelineRes.data.logs || []);
    } catch (err) {
      console.warn('Error loading execution detail:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutionAndTimeline();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    joinExecutionRoom(id);

    const unsubscribe = subscribeToExecutionEvents((event) => {
      if (event.executionId === id) {
        if (event.type === 'agent_log' && event.log) {
          setLogs((prev) => {
            if (prev.some((l) => (l._id || l.id) === (event.log._id || event.log.id))) {
              return prev;
            }
            return [...prev, event.log];
          });
        }

        if (event.type === 'execution_status') {
          setExecution((prev) => (prev ? { ...prev, status: event.status, currentNode: event.currentNode, outputs: event.outputs || prev.outputs } : prev));
        }
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [id]);

  useEffect(() => {
    timelineEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handlePause = async () => {
    try {
      setActionLoading(true);
      await api.post(`/executions/${id}/pause`);
      fetchExecutionAndTimeline();
    } catch (err) {
      alert(`Pause failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    try {
      setActionLoading(true);
      await api.post(`/executions/${id}/resume`);
      fetchExecutionAndTimeline();
    } catch (err) {
      alert(`Resume failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      setActionLoading(true);
      await api.post(`/executions/${id}/cancel`);
      fetchExecutionAndTimeline();
    } catch (err) {
      alert(`Cancel failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getAgentBadge = (agent) => {
    switch (agent) {
      case 'planner':
        return (
          <span className="rounded-full bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
            🧠 Planner Agent
          </span>
        );
      case 'execution':
        return (
          <span className="rounded-full bg-violet-500/10 border border-violet-500/30 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
            ⚙️ Execution Agent
          </span>
        );
      case 'validation':
        return (
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            ✅ Validation Agent
          </span>
        );
      case 'recovery':
        return (
          <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
            🔄 Recovery Agent
          </span>
        );
      case 'monitoring':
      default:
        return (
          <span className="rounded-full bg-sky-500/10 border border-sky-500/30 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
            📡 Monitoring Agent
          </span>
        );
    }
  };

  const getLevelBorder = (level) => {
    switch (level) {
      case 'success':
        return 'border-l-4 border-l-emerald-500 bg-white dark:bg-slate-900/90 shadow-sm';
      case 'error':
        return 'border-l-4 border-l-rose-500 bg-rose-50 dark:bg-rose-950/20 shadow-sm';
      case 'warning':
        return 'border-l-4 border-l-amber-500 bg-amber-50 dark:bg-amber-950/20 shadow-sm';
      default:
        return 'border-l-4 border-l-cyan-500 bg-white dark:bg-slate-900/90 shadow-sm';
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AppShell pageTitle="Loading Timeline">
          <div className="flex h-[calc(100vh-10rem)] items-center justify-center text-slate-400">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
              <p className="text-xs font-semibold">Connecting to agent live event stream...</p>
            </div>
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  const nodes = execution?.workflowSnapshot?.nodes || [];

  return (
    <ProtectedRoute>
      <AppShell
        pageTitle={`Run #${id}`}
        actionButton={
          <div className="flex items-center gap-2">
            {execution?.status === 'RUNNING' && (
              <>
                <button
                  onClick={handlePause}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition"
                >
                  <PauseCircle className="h-3.5 w-3.5" /> Pause Run
                </button>
                <button
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition"
                >
                  <StopCircle className="h-3.5 w-3.5" /> Cancel Run
                </button>
              </>
            )}

            {execution?.status === 'PAUSED' && (
              <button
                onClick={handleResume}
                disabled={actionLoading}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition"
              >
                <PlayCircle className="h-3.5 w-3.5" /> Resume Execution
              </button>
            )}

            <button
              onClick={fetchExecutionAndTimeline}
              className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Header Card with Status & Timing */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <Link href="/executions" className="hover:text-slate-900 dark:hover:text-white flex items-center gap-1">
                    <ArrowLeft className="h-3.5 w-3.5" /> All Executions
                  </Link>
                  <span>/</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400">{id}</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                  {execution?.workflowSnapshot?.name || 'Automation Execution'}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                    execution?.status === 'COMPLETED'
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : execution?.status === 'RUNNING'
                      ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 animate-pulse'
                      : execution?.status === 'FAILED'
                      ? 'bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {execution?.status}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {execution?.duration ? `${(execution.duration / 1000).toFixed(2)}s` : 'active'}
                </span>
              </div>
            </div>

            {/* Visual Node Execution Steps Progress Bar */}
            {nodes.length > 0 && (
              <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Workflow Step Sequence
                </h4>
                <div className="flex flex-wrap gap-2">
                  {nodes.map((node, i) => {
                    const isCurrent = execution?.currentNode === node.id;
                    return (
                      <div
                        key={node.id}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition ${
                          isCurrent
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 ring-2 ring-cyan-500/30 shadow-md shadow-cyan-500/20'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">{i + 1}.</span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">{node.data?.label || node.id}</span>
                        {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-ping" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2-Column Section: Live Timeline (Left 8 cols) & Outputs/Payload (Right 4 cols) */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Live Streaming Timeline */}
            <div className="lg:col-span-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 shadow-xl shadow-slate-200/40 dark:shadow-none backdrop-blur-xl flex flex-col h-[600px] transition-colors">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Live Multi-Agent Event Stream</h3>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Socket.IO Active
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2 font-mono text-xs">
                {logs.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 dark:text-slate-500">
                    Awaiting agent telemetry stream...
                  </div>
                ) : (
                  logs.map((log, index) => (
                    <div
                      key={log._id || log.id || index}
                      className={`rounded-2xl border border-slate-200 dark:border-slate-800/80 p-4 transition ${getLevelBorder(
                        log.level
                      )}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2 font-sans">
                        <div className="flex items-center gap-2">
                          {getAgentBadge(log.agent)}
                          {log.nodeId && (
                            <span className="rounded bg-slate-100 dark:bg-slate-950 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                              Node: {log.nodeId}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>

                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-sans text-xs">{log.message}</p>

                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-50 dark:bg-slate-950/80 p-2 text-[10px] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800/80">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      )}
                    </div>
                  ))
                )}
                <div ref={timelineEndRef} />
              </div>
            </div>

            {/* Output & Context Inspector */}
            <div className="lg:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 shadow-xl shadow-slate-200/40 dark:shadow-none backdrop-blur-xl flex flex-col h-[600px] transition-colors">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Execution Outputs & Payload</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Captured data across all agent nodes</p>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4">
                {execution?.error && (
                  <div className="rounded-2xl border border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-4 text-xs text-rose-700 dark:text-rose-300">
                    <h4 className="font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1 flex items-center gap-1.5">
                      <XCircle className="h-4 w-4" /> Execution Error
                    </h4>
                    <p className="leading-relaxed">
                      {typeof execution.error === 'object' ? JSON.stringify(execution.error, null, 2) : execution.error}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Step Output Store
                  </h4>
                  <pre className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 p-4 font-mono text-[11px] text-cyan-700 dark:text-cyan-300 leading-relaxed max-h-80">
                    {JSON.stringify(execution?.outputs || {}, null, 2)}
                  </pre>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Initial Trigger Inputs
                  </h4>
                  <pre className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 p-4 font-mono text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {JSON.stringify(execution?.inputs || {}, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

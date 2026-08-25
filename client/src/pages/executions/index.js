import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  PauseCircle,
  ChevronRight,
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import api from '../../services/api';
import { getSocket } from '../../services/socket';

export default function ExecutionsIndexPage() {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchExecutions = async () => {
    try {
      setLoading(true);
      const url = statusFilter ? `/executions?status=${statusFilter}` : '/executions';
      const { data } = await api.get(url);
      setExecutions(data.items || []);
    } catch (err) {
      console.warn('Failed to load executions:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, [statusFilter]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleEvent = (event) => {
      if (event.type === 'execution_status' || event.type === 'agent_log') {
        setExecutions((prev) =>
          prev.map((item) => {
            if ((item._id || item.id) === event.executionId) {
              return {
                ...item,
                status: event.status || item.status,
                currentNode: event.currentNode !== undefined ? event.currentNode : item.currentNode,
              };
            }
            return item;
          })
        );
      }
    };

    socket.on('execution:event', handleEvent);
    return () => {
      socket.off('execution:event', handleEvent);
    };
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
          </span>
        );
      case 'RUNNING':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400 animate-pulse">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Running
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
            <XCircle className="h-3.5 w-3.5" /> Failed
          </span>
        );
      case 'RETRYING':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" /> Retrying
          </span>
        );
      case 'PAUSED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <PauseCircle className="h-3.5 w-3.5 text-amber-500" /> Paused
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
            {status || 'PENDING'}
          </span>
        );
    }
  };

  return (
    <ProtectedRoute>
      <AppShell pageTitle="Executions">
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 shadow-sm backdrop-blur-xl transition-colors">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status:</span>
              <div className="flex flex-wrap gap-1.5">
                {['', 'RUNNING', 'COMPLETED', 'FAILED', 'RETRYING', 'PAUSED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                      statusFilter === st
                        ? 'bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40'
                        : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {st || 'All'}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={fetchExecutions}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            >
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>

          {/* Executions Table / Card List */}
          {loading ? (
            <div className="py-20 text-center text-sm text-slate-400 animate-pulse">Loading execution records...</div>
          ) : executions.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-20 text-center text-slate-400 dark:text-slate-500">
              <PlayCircle className="mx-auto h-10 w-10 mb-3 opacity-30" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-300">No execution runs found</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Trigger an automation from your Workflows console to see live agent audit logs.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {executions.map((exec) => {
                const id = exec._id || exec.id;
                const wfName = exec.workflowSnapshot?.name || 'Automation Pipeline';
                const startTime = exec.startTime ? new Date(exec.startTime).toLocaleString() : 'N/A';
                const duration = exec.duration ? `${(exec.duration / 1000).toFixed(2)}s` : 'active';

                return (
                  <Link
                    key={id}
                    href={`/executions/${id}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/80 p-5 transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 shadow-md shadow-slate-200/50 dark:shadow-none backdrop-blur-xl group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition truncate">
                          {wfName}
                        </h3>
                        {getStatusBadge(exec.status)}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">ID: {id}</span>
                        <span>Started: {startTime}</span>
                        <span>Duration: <strong className="text-slate-800 dark:text-slate-200">{duration}</strong></span>
                        {exec.retryCount > 0 && (
                          <span className="text-amber-600 dark:text-amber-400 font-semibold">{exec.retryCount} Retries</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 group-hover:translate-x-0.5 transition">
                        View Live Timeline <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

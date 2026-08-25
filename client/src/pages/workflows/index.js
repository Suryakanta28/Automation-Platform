import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  GitFork,
  Search,
  Plus,
  Sparkles,
  Play,
  Copy,
  Trash2,
  Edit3,
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import api from '../../services/api';

export default function WorkflowsIndexPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionInProgress, setActionInProgress] = useState(null);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedTag) params.append('tag', selectedTag);
      if (statusFilter) params.append('status', statusFilter);

      const { data } = await api.get(`/workflows?${params.toString()}`);
      setWorkflows(data.items || []);
    } catch (err) {
      console.warn('Failed to fetch workflows:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, [searchTerm, selectedTag, statusFilter]);

  const handleExecute = async (id) => {
    try {
      setActionInProgress(id);
      const res = await api.post(`/workflows/${id}/execute`, {
        inputs: { triggeredVia: 'workflow_hub' },
      });
      router.push(`/executions/${res.data._id || res.data.id}`);
    } catch (err) {
      alert(`Execution failed: ${err.message}`);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      setActionInProgress(id);
      await api.post(`/workflows/${id}/duplicate`);
      fetchWorkflows();
    } catch (err) {
      alert(`Duplication failed: ${err.message}`);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete workflow "${name}"?`)) return;
    try {
      setActionInProgress(id);
      await api.delete(`/workflows/${id}`);
      fetchWorkflows();
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell
        pageTitle="Workflows"
        actionButton={
          <div className="flex items-center gap-2">
            <Link
              href="/workflows/builder"
              className="flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" /> AI Generator
            </Link>
            <Link
              href="/workflows/new"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Create Blank
            </Link>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Top Filter Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 shadow-sm backdrop-blur-xl transition-colors">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Search workflows by title, tags, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/80 pl-10 pr-3.5 py-2 text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-cyan-500"
              />
            </div>

            {/* Status & Tag Filters */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/80 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 outline-none"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="paused">Paused</option>
              </select>

              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedTag('');
                  setStatusFilter('');
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Workflow Cards Grid */}
          {loading ? (
            <div className="py-20 text-center text-sm text-slate-400 animate-pulse">Loading workflows...</div>
          ) : workflows.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-20 text-center text-slate-400 dark:text-slate-500">
              <GitFork className="mx-auto h-10 w-10 mb-3 opacity-30" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-300">No workflows found</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                No automations matched your filters or none have been created yet.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <Link
                  href="/workflows/builder"
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:bg-cyan-400"
                >
                  Generate with AI
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {workflows.map((wf) => {
                const id = wf._id || wf.id;
                const isOperating = actionInProgress === id;

                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/80 p-6 shadow-lg shadow-slate-200/50 dark:shadow-xl backdrop-blur-xl transition hover:border-slate-300 dark:hover:border-slate-700"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <Link
                            href={`/workflows/${id}`}
                            className="font-bold text-base text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 truncate block"
                          >
                            {wf.name}
                          </Link>
                          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                            Version {wf.version || 1} &bull; {(wf.nodes || []).length} steps
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            wf.status === 'active'
                              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {wf.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                        {wf.description || 'No description available for this automation.'}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {(wf.tags || []).map((tag) => (
                          <button
                            key={tag}
                            onClick={() => setSelectedTag(tag)}
                            className="rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 text-[10px] font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="border-t border-slate-200 dark:border-slate-800/80 pt-4 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleExecute(id)}
                        disabled={isOperating}
                        className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition disabled:opacity-60"
                      >
                        <Play className="h-3.5 w-3.5" /> Run
                      </button>

                      <div className="flex items-center gap-1">
                        <Link
                          href={`/workflows/${id}`}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition"
                          title="Edit Canvas"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDuplicate(id)}
                          disabled={isOperating}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition"
                          title="Clone Workflow"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(id, wf.name)}
                          disabled={isOperating}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-rose-500 transition"
                          title="Delete Workflow"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

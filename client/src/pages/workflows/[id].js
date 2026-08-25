import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  Save,
  Play,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import NodePalette from '../../components/NodePalette/NodePalette';
import NodeConfigPanel from '../../components/NodeConfigPanel/NodeConfigPanel';
import useWorkflowStore from '../../store/workflowStore';
import api from '../../services/api';

export default function WorkflowEditorPage() {
  const router = useRouter();
  const { id } = router.query;

  const {
    workflowId,
    name,
    description,
    status,
    version,
    tags,
    triggerConfig,
    nodes,
    edges,
    loadWorkflow,
    resetCanvas,
    setWorkflowMeta,
    isDirty,
  } = useWorkflowStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;

    if (id === 'new') {
      resetCanvas();
      setLoading(false);
      return;
    }

    const fetchWorkflow = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/workflows/${id}`);
        loadWorkflow(data);
      } catch (err) {
        alert(`Failed to load workflow: ${err.message}`);
        router.push('/workflows');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkflow();
  }, [id]);

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        name,
        description,
        status,
        tags,
        triggerConfig,
        nodes,
        edges,
      };

      if (id === 'new' || !workflowId) {
        const { data } = await api.post('/workflows', payload);
        router.push(`/workflows/${data._id || data.id}`);
      } else {
        const { data } = await api.put(`/workflows/${id}`, payload);
        loadWorkflow(data);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleExecute = async () => {
    try {
      setExecuting(true);
      // Auto-save changes first if dirty
      if (isDirty && id !== 'new') {
        await api.put(`/workflows/${id}`, { name, description, status, tags, triggerConfig, nodes, edges });
      }

      const activeId = id === 'new' ? workflowId : id;
      const { data } = await api.post(`/workflows/${activeId}/execute`, {
        inputs: { triggeredAt: new Date().toISOString() },
      });

      router.push(`/executions/${data._id || data.id}`);
    } catch (err) {
      alert(`Execution launch failed: ${err.message}`);
    } finally {
      setExecuting(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AppShell pageTitle="Loading Canvas">
          <div className="flex h-[calc(100vh-10rem)] items-center justify-center text-slate-400">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
              <p className="text-xs font-semibold">Loading visual workflow canvas...</p>
            </div>
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AppShell
        pageTitle={name || 'Workflow Editor'}
        actionButton={
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition shadow-sm"
            >
              {saveSuccess ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" /> Saved!
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Canvas'}
                </>
              )}
            </button>

            <button
              onClick={handleExecute}
              disabled={executing}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" /> {executing ? 'Launching...' : 'Run Pipeline'}
            </button>
          </div>
        }
      >
        <div className="flex flex-col h-[calc(100vh-8.5rem)]">
          {/* Top Metadata Bar */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 transition-colors">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Link href="/workflows" className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1">
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </Link>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setWorkflowMeta({ name: e.target.value })}
                className="rounded-lg bg-transparent px-2 py-1 font-bold text-slate-900 dark:text-white outline-none hover:bg-slate-100 dark:hover:bg-slate-900 focus:bg-slate-100 dark:focus:bg-slate-900 focus:ring-1 focus:ring-cyan-500 max-w-sm truncate"
                placeholder="Workflow Name"
              />
              <span className="rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-[10px] font-mono text-cyan-600 dark:text-cyan-400">
                v{version || 1}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={status}
                onChange={(e) => setWorkflowMeta({ status: e.target.value })}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 outline-none"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>

              <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                {nodes.length} nodes &bull; {edges.length} edges
              </span>
            </div>
          </div>

          {/* 3-Column Editor Layout: Palette (left), Canvas (center), Config (right) */}
          <div className="flex flex-1 overflow-hidden border-t border-slate-200 dark:border-slate-800">
            {/* Left Column: Draggable Node Palette */}
            <NodePalette />

            {/* Center Column: React Flow Canvas */}
            <div className="flex-1 relative">
              <WorkflowCanvas className="h-full w-full" />
            </div>

            {/* Right Column: Node Config Panel */}
            <NodeConfigPanel />
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

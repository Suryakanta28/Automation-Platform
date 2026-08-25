import { useState } from 'react';
import { useRouter } from 'next/router';
import {
  Sparkles,
  Play,
  Save,
  RefreshCw,
  Cpu,
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import useWorkflowStore from '../../store/workflowStore';
import api from '../../services/api';

const samplePrompts = [
  'Extract invoice vendor and total from incoming Gmail and append to Google Sheets with Slack notification',
  'Triage urgent customer support tickets from webhook and escalate to Discord on-call operator',
  'Daily morning summary of KPI metrics from Google Sheets posted to Slack operations channel',
  'Listen for new GitHub release webhook and send automated summary email to team leads',
];

export default function WorkflowBuilderPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const { loadWorkflow, nodes, edges, name, description, triggerConfig, tags } = useWorkflowStore();

  const handleGenerate = async (customPrompt) => {
    const textToUse = customPrompt || prompt;
    if (!textToUse.trim()) return;

    try {
      setGenerating(true);
      const { data } = await api.post('/workflows/generate', { prompt: textToUse });
      setGeneratedResult(data);
      loadWorkflow(data);
    } catch (err) {
      alert(`AI Generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveAndOpen = async () => {
    try {
      setSaving(true);
      const { data } = await api.post('/workflows', {
        name: name || 'AI Generated Automation',
        description: description || `Generated from prompt: "${prompt}"`,
        status: 'active',
        triggerConfig: triggerConfig || { type: 'manual' },
        nodes,
        edges,
        tags: tags.length > 0 ? tags : ['ai-generated', 'automated'],
      });

      router.push(`/workflows/${data._id || data.id}`);
    } catch (err) {
      alert(`Failed to save workflow: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleExecuteImmediately = async () => {
    try {
      setSaving(true);
      const { data: saved } = await api.post('/workflows', {
        name: name || 'AI Generated Automation',
        description: description || `Generated from prompt: "${prompt}"`,
        status: 'active',
        triggerConfig: triggerConfig || { type: 'manual' },
        nodes,
        edges,
        tags: tags.length > 0 ? tags : ['ai-generated'],
      });

      const execRes = await api.post(`/workflows/${saved._id || saved.id}/execute`, {
        inputs: { promptSource: prompt },
      });

      router.push(`/executions/${execRes.data._id || execRes.data.id}`);
    } catch (err) {
      alert(`Failed to launch workflow: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell pageTitle="AI Workflow Generator">
        <div className="flex flex-col h-[calc(100vh-8.5rem)] gap-4">
          {/* Top Prompt Input Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl transition-colors">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" /> Natural Language AI Graph Builder
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">Describe what you want to automate</h2>
              </div>

              {generatedResult && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveAndOpen}
                    disabled={saving}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  >
                    <Save className="h-4 w-4" /> Save & Open Canvas
                  </button>
                  <button
                    onClick={handleExecuteImmediately}
                    disabled={saving}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition"
                  >
                    <Play className="h-4 w-4" /> Run Automation Live
                  </button>
                </div>
              )}
            </div>

            {/* Prompt Input Field & Submit */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="e.g. When an invoice arrives in Gmail, extract total and vendor with AI, append to Google Sheets, and alert Slack #finance..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                  className="w-full rounded-2xl border border-slate-300 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/80 pl-4 pr-12 py-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                />
              </div>
              <button
                onClick={() => handleGenerate()}
                disabled={generating || !prompt.trim()}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-cyan-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-cyan-300 disabled:opacity-50 transition shrink-0"
              >
                {generating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Synthesizing Graph...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Generate Graph
                  </>
                )}
              </button>
            </div>

            {/* Prompt Example Chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Quick templates:</span>
              {samplePrompts.map((sample) => (
                <button
                  key={sample}
                  onClick={() => {
                    setPrompt(sample);
                    handleGenerate(sample);
                  }}
                  className="rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/80 px-3 py-1 text-[11px] text-slate-700 dark:text-slate-300 hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-300 transition truncate max-w-xs text-left"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Canvas Preview Area */}
          <div className="flex-1 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden shadow-2xl relative">
            {nodes.length > 0 ? (
              <WorkflowCanvas className="h-full w-full" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-400 dark:text-slate-500">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 text-cyan-600 dark:text-cyan-400/60 mb-4 shadow-sm">
                  <Cpu className="h-10 w-10 animate-pulse" />
                </div>
                <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">Awaiting Automation Prompt</h3>
                <p className="mt-1 max-w-sm text-xs text-slate-500 leading-relaxed">
                  Type an automation prompt above or click one of the quick templates to watch the AI materialize a visual workflow.
                </p>
              </div>
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

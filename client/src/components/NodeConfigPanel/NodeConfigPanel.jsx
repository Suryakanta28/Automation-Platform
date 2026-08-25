import React from 'react';
import { X, Trash2, Sliders } from 'lucide-react';
import useWorkflowStore from '../../store/workflowStore';

export default function NodeConfigPanel() {
  const { selectedNode, setSelectedNode, updateNodeConfig, deleteNode } = useWorkflowStore();

  if (!selectedNode) return null;

  const { id, data = {} } = selectedNode;
  const config = data.config || {};
  const provider = data.provider || data.nodeType;

  const handleLabelChange = (e) => {
    updateNodeConfig(id, { label: e.target.value });
  };

  const handleConfigFieldChange = (key, value) => {
    updateNodeConfig(id, {
      config: {
        ...config,
        [key]: value,
      },
    });
  };

  const handleDelete = () => {
    deleteNode(id);
  };

  return (
    <div className="flex h-full w-80 flex-col border-l border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white backdrop-blur-xl transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Step Configuration</h3>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Form Fields */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* Node ID & Type Tag */}
        <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950/80 p-2.5 border border-slate-200 dark:border-slate-800">
          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">ID: {id}</span>
          <span className="rounded bg-cyan-500/10 dark:bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-600 dark:text-cyan-300 uppercase">
            {data.nodeType || 'step'}
          </span>
        </div>

        {/* Step Label */}
        <div>
          <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Step Name</label>
          <input
            type="text"
            value={data.label || ''}
            onChange={handleLabelChange}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        {/* AI Agent Fields */}
        {(data.nodeType === 'ai_agent' || data.nodeType === 'agentNode') && (
          <>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Model</label>
              <select
                value={config.model || 'gemini-1.5-flash'}
                onChange={(e) => handleConfigFieldChange('model', e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none focus:border-cyan-500"
              >
                <option value="gemini-1.5-flash">Google Gemini 1.5 Flash</option>
                <option value="gemini-1.5-pro">Google Gemini 1.5 Pro</option>
                <option value="gpt-4o-mini">OpenAI GPT-4o Mini (via OpenRouter)</option>
                <option value="meta-llama/llama-3.1-70b-instruct">Llama 3.1 70B (via OpenRouter)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Prompt / Extraction Instructions</label>
              <textarea
                rows={4}
                value={config.prompt || ''}
                onChange={(e) => handleConfigFieldChange('prompt', e.target.value)}
                placeholder="Enter prompt instructions for this AI agent step..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-200 outline-none focus:border-cyan-500 leading-relaxed font-mono text-[11px]"
              />
              <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                Supports templating variables, e.g. <code className="text-cyan-600 dark:text-cyan-400">{'{{node-1.vendor}}'}</code>
              </p>
            </div>
          </>
        )}

        {/* Gmail Fields */}
        {(provider === 'gmail' || data.nodeType === 'gmail') && (
          <>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Action</label>
              <select
                value={config.action || 'send_email'}
                onChange={(e) => handleConfigFieldChange('action', e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
              >
                <option value="send_email">Send Email</option>
                <option value="read_email">Read / Search Emails</option>
              </select>
            </div>

            {config.action === 'read_email' ? (
              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Search Query</label>
                <input
                  type="text"
                  value={config.query || ''}
                  onChange={(e) => handleConfigFieldChange('query', e.target.value)}
                  placeholder="is:unread label:INBOX"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Recipient (To)</label>
                  <input
                    type="text"
                    value={config.to || ''}
                    onChange={(e) => handleConfigFieldChange('to', e.target.value)}
                    placeholder="operator@company.com or {{node-1.customerEmail}}"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Subject</label>
                  <input
                    type="text"
                    value={config.subject || ''}
                    onChange={(e) => handleConfigFieldChange('subject', e.target.value)}
                    placeholder="Subject line"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* Slack Fields */}
        {(provider === 'slack' || data.nodeType === 'slack') && (
          <>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Channel</label>
              <input
                type="text"
                value={config.channel || ''}
                onChange={(e) => handleConfigFieldChange('channel', e.target.value)}
                placeholder="#general or #alerts"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Message Body</label>
              <textarea
                rows={3}
                value={config.message || ''}
                onChange={(e) => handleConfigFieldChange('message', e.target.value)}
                placeholder="Alert message content..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-200 outline-none leading-relaxed"
              />
            </div>
          </>
        )}

        {/* Discord Fields */}
        {(provider === 'discord' || data.nodeType === 'discord') && (
          <>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Channel ID</label>
              <input
                type="text"
                value={config.channelId || ''}
                onChange={(e) => handleConfigFieldChange('channelId', e.target.value)}
                placeholder="1092837465"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Content</label>
              <textarea
                rows={3}
                value={config.content || ''}
                onChange={(e) => handleConfigFieldChange('content', e.target.value)}
                placeholder="Discord message content..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-200 outline-none"
              />
            </div>
          </>
        )}

        {/* Google Sheets Fields */}
        {(provider === 'google-sheets' || provider === 'google_sheets' || data.nodeType === 'google_sheets') && (
          <>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Spreadsheet ID</label>
              <input
                type="text"
                value={config.spreadsheetId || ''}
                onChange={(e) => handleConfigFieldChange('spreadsheetId', e.target.value)}
                placeholder="invoices_2026_ledger"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Target Range</label>
              <input
                type="text"
                value={config.range || 'Sheet1!A:E'}
                onChange={(e) => handleConfigFieldChange('range', e.target.value)}
                placeholder="Sheet1!A:E"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none"
              />
            </div>
          </>
        )}

        {/* Condition Fields */}
        {(data.nodeType === 'condition' || data.nodeType === 'conditionNode') && (
          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Evaluation Expression</label>
            <input
              type="text"
              value={config.condition || ''}
              onChange={(e) => handleConfigFieldChange('condition', e.target.value)}
              placeholder="{{node-2.amount}} > 500"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-200 outline-none font-mono text-[11px]"
            />
          </div>
        )}
      </div>

      {/* Footer / Delete */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-4">
        <button
          type="button"
          onClick={handleDelete}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2.5 font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition"
        >
          <Trash2 className="h-4 w-4" /> Delete Node
        </button>
      </div>
    </div>
  );
}

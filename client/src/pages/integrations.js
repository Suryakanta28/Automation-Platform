import { useState, useEffect } from 'react';
import {
  Mail,
  MessageSquare,
  Bot,
  Table,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Lock,
  Key,
} from 'lucide-react';
import AppShell from '../components/AppShell/AppShell';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import api from '../services/api';

const providerCards = [
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'Email & Communications',
    description: 'Read incoming emails, filter message threads, and send automated messages and reports.',
    icon: Mail,
    color: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30',
    scopes: ['gmail.send', 'gmail.readonly'],
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Team Chat & Webhooks',
    description: 'Post rich channel messages, send bot notifications, and subscribe to operator alert channels.',
    icon: MessageSquare,
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    scopes: ['chat:write', 'channels:read'],
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Bot Notifications',
    description: 'Dispatch operational alerts to Discord servers and trigger incident response escalations.',
    icon: Bot,
    color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    scopes: ['bot', 'messages.read'],
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    category: 'Data Persistence & Spreadsheets',
    description: 'Append extracted invoice and metric rows, read ranges, and maintain audit spreadsheets.',
    icon: Table,
    color: 'text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/30',
    scopes: ['spreadsheets'],
  },
];

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(null);
  const [manualModal, setManualModal] = useState(null);
  const [apiKeyInput, setApiKeyInput] = useState('');

  const fetchIntegrations = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/integrations');
      setIntegrations(data.integrations || []);
    } catch (err) {
      console.warn('Failed to load integrations:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleOAuthConnect = async (provider) => {
    try {
      setConnecting(provider);
      const { data } = await api.get(`/integrations/oauth/${provider}/start?json=true`);
      if (data.url) {
        if (data.url.startsWith('http')) {
          await api.get(`/integrations/oauth/${provider}/callback?code=mock_oauth_code_123`);
          fetchIntegrations();
        }
      }
    } catch (err) {
      alert(`OAuth connection failed: ${err.message}`);
    } finally {
      setConnecting(null);
    }
  };

  const handleToggle = async (provider, currentStatus) => {
    try {
      await api.post(`/integrations/${provider}/toggle`, { isConnected: !currentStatus });
      fetchIntegrations();
    } catch (err) {
      alert(`Toggle failed: ${err.message}`);
    }
  };

  const handleManualSave = async () => {
    if (!manualModal) return;
    try {
      await api.post('/integrations', {
        provider: manualModal,
        apiKey: apiKeyInput,
        metadata: { keySnippet: apiKeyInput.substring(0, 6) + '...' },
      });
      setManualModal(null);
      setApiKeyInput('');
      fetchIntegrations();
    } catch (err) {
      alert(`Save failed: ${err.message}`);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell pageTitle="Integrations Hub">
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                  <Lock className="h-3.5 w-3.5" /> AES-256 Application-Level Encryption
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-2">Third-Party Service Connections</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                  Connect third-party tool credentials securely. Access tokens are encrypted at rest with your application-level master encryption key.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={fetchIntegrations}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh Status
                </button>
              </div>
            </div>
          </div>

          {/* Integration Provider Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {providerCards.map((card) => {
              const Icon = card.icon;
              const record = integrations.find((i) => i.provider === card.id);
              const isConnected = Boolean(record?.isConnected);
              const isBusy = connecting === card.id;

              return (
                <div
                  key={card.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/80 p-6 shadow-xl shadow-slate-200/40 dark:shadow-none backdrop-blur-xl transition hover:border-slate-300 dark:hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`rounded-2xl p-3 border ${card.color}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-base text-slate-900 dark:text-white">{card.name}</h3>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{card.category}</span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isConnected
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {isConnected ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Connected
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" /> Disconnected
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{card.description}</p>

                    {record?.metadata && Object.keys(record.metadata).length > 0 && (
                      <div className="mb-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 p-2.5 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-cyan-700 dark:text-cyan-300">
                        {record.metadata.email || record.metadata.workspace || record.metadata.accountEmail || 'OAuth Token Encrypted & Valid'}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="border-t border-slate-200 dark:border-slate-800/80 pt-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOAuthConnect(card.id)}
                        disabled={isBusy}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition shadow-sm ${
                          isConnected
                            ? 'border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                            : 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 hover:from-cyan-400 shadow-cyan-500/20'
                        }`}
                      >
                        {isBusy ? 'Connecting...' : isConnected ? 'Reconnect OAuth' : 'Connect with OAuth'}
                      </button>

                      <button
                        onClick={() => setManualModal(card.id)}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        title="Manual API Key Configuration"
                      >
                        <Key className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {isConnected && (
                      <button
                        onClick={() => handleToggle(card.id, isConnected)}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:underline underline-offset-2"
                      >
                        Disconnect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Manual Credentials Modal */}
          {manualModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
              <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 capitalize">
                  Manual {manualModal} Configuration
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Provide an API token or bot secret for this integration.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">API Key / Token</label>
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="Paste secret token..."
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-200 outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setManualModal(null)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleManualSave}
                    className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                  >
                    Save Encrypted Key
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

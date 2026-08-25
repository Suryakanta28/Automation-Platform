import { useState, useEffect } from 'react';
import {
  Shield,
  RefreshCw,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import AppShell from '../components/AppShell/AppShell';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import api from '../services/api';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const [healthRes, intHealthRes] = await Promise.all([
        api.get('/health'),
        api.get('/integrations/status'),
      ]);
      setHealth({ ...healthRes.data, ...intHealthRes.data });
    } catch (err) {
      console.warn('Failed to load system diagnostics:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <ProtectedRoute>
      <AppShell pageTitle="System Settings & Security">
        <div className="space-y-6 max-w-4xl">
          {/* Operator Profile Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl transition-colors">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 font-bold text-xl border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'O'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.name || 'Operator Profile'}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email || 'operator@agentflow.ai'}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="rounded-full bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                    Role: {user?.role || 'operator'}
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    ID: {user?.id || 'default_operator'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Theme Settings Selector */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <Palette className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Console Theme Settings</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Customize the visual appearance of your operations console.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-between rounded-2xl border p-4 transition ${
                  theme === 'light'
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 ring-2 ring-cyan-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-500 border border-amber-500/30">
                    <Sun className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-sm">Light Mode</h4>
                    <p className="text-[11px] text-slate-500">Crisp high-contrast light console</p>
                  </div>
                </div>
                {theme === 'light' && <span className="h-2 w-2 rounded-full bg-cyan-500" />}
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-between rounded-2xl border p-4 transition ${
                  theme === 'dark'
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300 ring-2 ring-cyan-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-400 border border-cyan-500/30">
                    <Moon className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-sm">Dark Mode</h4>
                    <p className="text-[11px] text-slate-500">Sleek midnight operations console</p>
                  </div>
                </div>
                {theme === 'dark' && <span className="h-2 w-2 rounded-full bg-cyan-500" />}
              </button>
            </div>
          </div>

          {/* System Diagnostics & Key Health */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl transition-colors">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Platform Health & Security Checks</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Master encryption keys, database state, and AI providers</p>
              </div>
              <button
                onClick={fetchHealth}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              >
                <RefreshCw className="h-3 w-3" /> Re-check
              </button>
            </div>

            <div className="space-y-3">
              {[
                {
                  label: 'Credential Encryption Engine',
                  detail: 'AES-256-CBC with CREDENTIAL_ENCRYPTION_KEY',
                  status: health?.encryptionActive ?? true,
                  badge: 'Protected',
                },
                {
                  label: 'Database Substrate',
                  detail: health?.database === 'mongodb' ? 'MongoDB Production Cluster' : 'High-Performance In-Memory Dual Mode Store',
                  status: true,
                  badge: health?.database || 'Active',
                },
                {
                  label: 'LangGraph Orchestration Substrate',
                  detail: 'Importable multi-agent graph execution substrate',
                  status: true,
                  badge: health?.langGraph || 'available',
                },
                {
                  label: 'OpenRouter AI Provider',
                  detail: health?.openRouterConfigured ? 'Connected (Llama 3.1 & GPT Models)' : 'Operating in smart deterministic rule mode',
                  status: health?.openRouterConfigured,
                  badge: health?.openRouterConfigured ? 'Online' : 'Fallback Engine Active',
                },
                {
                  label: 'Google Gemini AI Provider',
                  detail: health?.geminiConfigured ? 'Connected (Gemini 1.5 Flash / Pro)' : 'Operating in smart deterministic rule mode',
                  status: health?.geminiConfigured,
                  badge: health?.geminiConfigured ? 'Online' : 'Fallback Engine Active',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/60 p-4 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm">
                      <Shield className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-slate-900 dark:text-white">{item.label}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.detail}</p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      item.status
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                        : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

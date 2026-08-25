import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, CheckCircle2, AlertTriangle, XCircle, Info, Check, Trash2, X } from 'lucide-react';
import api from '../../services/api';

export default function NotificationsDrawer({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } catch (err) {
      console.warn('Failed to load notifications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id || n.id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      await api.delete('/notifications');
      setNotifications([]);
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />;
      case 'failure':
        return <XCircle className="h-5 w-5 text-rose-500 dark:text-rose-400" />;
      case 'escalation':
        return <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />;
      default:
        return <Info className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 dark:bg-slate-950/70 backdrop-blur-sm transition-opacity">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xl transition-colors">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Operator Alerts</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{notifications.filter((n) => !n.isRead).length} unread notifications</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Controls */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/40 px-5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 hover:text-cyan-600 dark:hover:text-cyan-300 transition"
          >
            <Check className="h-3.5 w-3.5" /> Mark all read
          </button>
          <button
            onClick={handleClearAll}
            className="flex items-center gap-1.5 hover:text-rose-600 dark:hover:text-rose-300 transition"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear all
          </button>
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400 animate-pulse">Loading alerts...</div>
          ) : notifications.length === 0 ? (
            <div className="py-16 text-center text-slate-400 dark:text-slate-500">
              <Bell className="mx-auto h-8 w-8 mb-2 opacity-30" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">All clear</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">No alerts or failure escalations right now.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id || n.id}
                className={`relative rounded-xl border p-4 transition ${
                  n.isRead
                    ? 'border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white shadow-md shadow-slate-200/50 dark:shadow-cyan-950/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getIcon(n.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">{n.title}</h4>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                        {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>

                    <div className="mt-3 flex items-center justify-between">
                      {n.executionId ? (
                        <Link
                          href={`/executions/${n.executionId}`}
                          onClick={onClose}
                          className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-2"
                        >
                          View timeline &rarr;
                        </Link>
                      ) : (
                        <span />
                      )}

                      {!n.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(n._id || n.id)}
                          className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

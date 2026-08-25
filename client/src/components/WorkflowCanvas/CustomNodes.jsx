import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Zap, Sparkles, Mail, MessageSquare, Bot, Table, GitBranch, Code } from 'lucide-react';

const providerIcons = {
  gmail: Mail,
  slack: MessageSquare,
  discord: Bot,
  'google-sheets': Table,
  google_sheets: Table,
};

export const TriggerNode = memo(({ data, selected }) => {
  return (
    <div
      className={`relative min-w-[220px] rounded-2xl border bg-white dark:bg-slate-900/95 p-4 shadow-xl backdrop-blur-md transition-all ${
        selected
          ? 'border-cyan-500 ring-2 ring-cyan-500/40 shadow-cyan-500/20'
          : 'border-cyan-500/40 dark:border-cyan-500/30'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 p-2 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 shadow-sm">
          <Zap className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">Trigger</span>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{data.label || 'Workflow Trigger'}</h4>
        </div>
      </div>
      {data.config?.event && (
        <div className="mt-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/80 px-2 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 truncate">
          {data.config.event}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-cyan-500"
      />
    </div>
  );
});

export const AgentNode = memo(({ data, selected }) => {
  return (
    <div
      className={`relative min-w-[240px] rounded-2xl border bg-white dark:bg-slate-900/95 p-4 shadow-xl backdrop-blur-md transition-all ${
        selected
          ? 'border-violet-500 ring-2 ring-violet-500/40 shadow-violet-500/20'
          : 'border-violet-500/40 dark:border-violet-500/30'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-violet-500"
      />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-violet-500/10 dark:bg-violet-500/20 p-2 text-violet-600 dark:text-violet-400 border border-violet-500/30 shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">AI Agent</span>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{data.label || 'AI Task'}</h4>
          </div>
        </div>
        <span className="rounded bg-violet-500/10 border border-violet-500/30 px-1.5 py-0.5 text-[9px] font-mono text-violet-600 dark:text-violet-300">
          {data.config?.model || 'LLM'}
        </span>
      </div>
      {data.config?.prompt && (
        <p className="mt-2.5 line-clamp-2 rounded-lg bg-slate-50 dark:bg-slate-950/80 p-2 text-[11px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 leading-tight">
          {data.config.prompt}
        </p>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-violet-500"
      />
    </div>
  );
});

export const IntegrationNode = memo(({ data, selected }) => {
  const provider = data.provider || (data.nodeType === 'gmail' ? 'gmail' : data.nodeType === 'slack' ? 'slack' : data.nodeType === 'discord' ? 'discord' : 'google-sheets');
  const Icon = providerIcons[provider] || Bot;

  const colorStyles = {
    gmail: { border: 'border-rose-500/40 dark:border-rose-500/30', bg: 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30', ring: 'ring-rose-500/40' },
    slack: { border: 'border-emerald-500/40 dark:border-emerald-500/30', bg: 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', ring: 'ring-emerald-500/40' },
    discord: { border: 'border-indigo-500/40 dark:border-indigo-500/30', bg: 'bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/30', ring: 'ring-indigo-500/40' },
    'google-sheets': { border: 'border-teal-500/40 dark:border-teal-500/30', bg: 'bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 border-teal-500/30', ring: 'ring-teal-500/40' },
  }[provider] || { border: 'border-emerald-500/40 dark:border-emerald-500/30', bg: 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', ring: 'ring-emerald-500/40' };

  return (
    <div
      className={`relative min-w-[230px] rounded-2xl border bg-white dark:bg-slate-900/95 p-4 shadow-xl backdrop-blur-md transition-all ${
        selected ? `border-cyan-600 dark:border-white ring-2 ${colorStyles.ring}` : colorStyles.border
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-emerald-500"
      />
      <div className="flex items-center gap-3">
        <div className={`rounded-xl p-2 border ${colorStyles.bg} shadow-sm`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 capitalize">{provider}</span>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{data.label || `${provider} Action`}</h4>
        </div>
      </div>
      {data.config && (
        <div className="mt-2.5 truncate rounded-lg bg-slate-50 dark:bg-slate-950/80 px-2 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
          {data.config.action || data.config.channel || data.config.to || data.config.spreadsheetId || 'default action'}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-emerald-500"
      />
    </div>
  );
});

export const ConditionNode = memo(({ data, selected }) => {
  return (
    <div
      className={`relative min-w-[210px] rounded-2xl border bg-white dark:bg-slate-900/95 p-4 shadow-xl backdrop-blur-md transition-all ${
        selected ? 'border-amber-500 ring-2 ring-amber-500/40 shadow-amber-500/20' : 'border-amber-500/40 dark:border-amber-500/30'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-amber-500"
      />
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-amber-500/10 dark:bg-amber-500/20 p-2 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-sm">
          <GitBranch className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Router</span>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{data.label || 'Condition'}</h4>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3.5 !w-3.5 !border-2 !border-white dark:!border-slate-900 !bg-amber-500"
      />
    </div>
  );
});

import { GitFork, Activity, CheckCircle, AlertTriangle, PlayCircle } from 'lucide-react';

export default function MetricGrid({ metrics = {} }) {
  const cards = [
    {
      label: 'Total Workflows',
      value: metrics.workflowsCount ?? 0,
      icon: GitFork,
      accent: 'from-cyan-500/20 to-cyan-500/5',
      borderColor: 'border-cyan-500/30',
      textColor: 'text-cyan-600 dark:text-cyan-400',
      badge: `${metrics.activeWorkflowsCount ?? 0} active`,
    },
    {
      label: 'Total Executions',
      value: metrics.executionsCount ?? 0,
      icon: PlayCircle,
      accent: 'from-violet-500/20 to-violet-500/5',
      borderColor: 'border-violet-500/30',
      textColor: 'text-violet-600 dark:text-violet-400',
      badge: 'Multi-Agent',
    },
    {
      label: 'Success Rate',
      value: metrics.successRate || '100%',
      icon: CheckCircle,
      accent: 'from-emerald-500/20 to-emerald-500/5',
      borderColor: 'border-emerald-500/30',
      textColor: 'text-emerald-600 dark:text-emerald-400',
      badge: 'Validated',
    },
    {
      label: 'Escalations / Failures',
      value: metrics.failedCount ?? 0,
      icon: AlertTriangle,
      accent: 'from-amber-500/20 to-amber-500/5',
      borderColor: 'border-amber-500/30',
      textColor: 'text-amber-600 dark:text-amber-400',
      badge: 'Auto-Recovered',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`relative overflow-hidden rounded-2xl border ${card.borderColor} bg-white dark:bg-slate-900/90 p-5 shadow-lg shadow-slate-200/50 dark:shadow-none backdrop-blur-sm transition-all hover:scale-[1.01]`}
          >
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${card.accent} blur-xl`} />

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{card.label}</span>
              <div className={`rounded-xl bg-slate-100 dark:bg-slate-950 p-2.5 ${card.textColor} border border-slate-200 dark:border-slate-800`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{card.value}</span>
              <span className="rounded-full bg-slate-100 dark:bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                {card.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

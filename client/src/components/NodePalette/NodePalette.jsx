import React, { useState } from 'react';
import {
  Zap,
  Sparkles,
  Mail,
  MessageSquare,
  Bot,
  Table,
  GitBranch,
  Code,
  Search,
  Plus,
  Clock,
  Globe,
} from 'lucide-react';
import useWorkflowStore from '../../store/workflowStore';

const categories = [
  {
    name: 'Triggers',
    items: [
      {
        id: 'pal_webhook',
        type: 'triggerNode',
        nodeType: 'trigger',
        label: 'Webhook Trigger',
        icon: Globe,
        color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
        config: { type: 'webhook', method: 'POST', endpoint: '/webhook/event' },
      },
      {
        id: 'pal_schedule',
        type: 'triggerNode',
        nodeType: 'trigger',
        label: 'Cron / Schedule',
        icon: Clock,
        color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
        config: { type: 'schedule', cron: '0 9 * * 1-5' },
      },
      {
        id: 'pal_gmail_trigger',
        type: 'triggerNode',
        nodeType: 'trigger',
        provider: 'gmail',
        label: 'Gmail: New Email',
        icon: Mail,
        color: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30',
        config: { provider: 'gmail', event: 'gmail_new_message', query: 'is:unread' },
      },
    ],
  },
  {
    name: 'AI & Intelligence',
    items: [
      {
        id: 'pal_ai_extract',
        type: 'agentNode',
        nodeType: 'ai_agent',
        label: 'AI: Extract & Parse',
        icon: Sparkles,
        color: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/30',
        config: { prompt: 'Extract fields into JSON format', model: 'gemini-1.5-flash' },
      },
      {
        id: 'pal_ai_reasoning',
        type: 'agentNode',
        nodeType: 'ai_agent',
        label: 'AI: Decision Maker',
        icon: Sparkles,
        color: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/30',
        config: { prompt: 'Evaluate input and choose classification', model: 'gpt-4o-mini' },
      },
      {
        id: 'pal_condition',
        type: 'conditionNode',
        nodeType: 'condition',
        label: 'Condition / Filter',
        icon: GitBranch,
        color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30',
        config: { condition: '{{node-2.amount}} > 1000' },
      },
      {
        id: 'pal_transform',
        type: 'agentNode',
        nodeType: 'transform',
        label: 'Data Transform',
        icon: Code,
        color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30',
        config: { transformation: 'formatJson' },
      },
    ],
  },
  {
    name: 'Third-Party Actions',
    items: [
      {
        id: 'pal_gmail_send',
        type: 'integrationNode',
        nodeType: 'gmail',
        provider: 'gmail',
        label: 'Gmail: Send Mail',
        icon: Mail,
        color: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30',
        config: { action: 'send_email', to: 'operator@agentflow.ai', subject: 'Automated Alert' },
      },
      {
        id: 'pal_slack_post',
        type: 'integrationNode',
        nodeType: 'slack',
        provider: 'slack',
        label: 'Slack: Post Message',
        icon: MessageSquare,
        color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
        config: { action: 'post_message', channel: '#general', message: 'Hello from Agentflow AI' },
      },
      {
        id: 'pal_discord_msg',
        type: 'integrationNode',
        nodeType: 'discord',
        provider: 'discord',
        label: 'Discord: Bot Alert',
        icon: Bot,
        color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
        config: { action: 'post_message', channelId: '123456789', content: 'Alert notification' },
      },
      {
        id: 'pal_sheets_append',
        type: 'integrationNode',
        nodeType: 'google_sheets',
        provider: 'google-sheets',
        label: 'Sheets: Append Row',
        icon: Table,
        color: 'text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/30',
        config: { action: 'append_row', spreadsheetId: 'spreadsheet_default', range: 'Sheet1!A:E' },
      },
    ],
  },
];

export default function NodePalette() {
  const [searchTerm, setSearchTerm] = useState('');
  const addNode = useWorkflowStore((state) => state.addNode);

  const onDragStart = (event, item) => {
    event.dataTransfer.setData('application/agentflow-node', JSON.stringify(item));
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleAddClick = (item) => {
    addNode({
      type: item.type,
      label: item.label,
      nodeType: item.nodeType,
      provider: item.provider,
      config: item.config || {},
    });
  };

  return (
    <div className="flex h-full w-72 flex-col border-r border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white backdrop-blur-xl transition-colors">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 p-4">
        <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center justify-between">
          <span>Node Palette</span>
          <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 uppercase">Drag / Click</span>
        </h3>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search nodes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/80 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Palette Categories */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {categories.map((category) => {
          const filteredItems = category.items.filter((item) =>
            item.label.toLowerCase().includes(searchTerm.toLowerCase())
          );

          if (filteredItems.length === 0) return null;

          return (
            <div key={category.name} className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {category.name}
              </span>
              <div className="space-y-2">
                {filteredItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      onClick={() => handleAddClick(item)}
                      className="group flex cursor-grab items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800/90 bg-slate-50 dark:bg-slate-950/60 p-2.5 text-xs text-slate-800 dark:text-slate-200 transition-all hover:border-cyan-500/40 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800/80 active:cursor-grabbing shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`rounded-lg p-1.5 border ${item.color}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="font-medium truncate">{item.label}</span>
                      </div>
                      <button
                        type="button"
                        className="opacity-0 group-hover:opacity-100 rounded bg-slate-200 dark:bg-slate-800 p-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                        title="Add to canvas"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

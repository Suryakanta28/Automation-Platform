import mongoose from 'mongoose';
import dns from 'dns';
import { env } from './env.js';

// Ensure reliable DNS resolution for MongoDB Atlas SRV connections on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore if custom DNS cannot be set
}

let isConnected = false;

// Robust in-memory storage fallback for local development without MongoDB
export const inMemoryStore = {
  users: [],
  workflows: [
    {
      _id: 'wf_sample_1',
      id: 'wf_sample_1',
      name: 'Invoice Email to Sheets & Slack',
      description: 'Parses incoming invoice emails, extracts vendor & total, records to Google Sheets and notifies Slack.',
      owner: 'default_operator',
      status: 'active',
      triggerConfig: { type: 'event', event: 'gmail_new_message', filter: 'subject:Invoice' },
      version: 1,
      tags: ['finance', 'automation', 'email'],
      nodes: [
        {
          id: 'node-1',
          type: 'triggerNode',
          position: { x: 80, y: 180 },
          data: {
            label: 'Gmail: Invoice Received',
            nodeType: 'trigger',
            provider: 'gmail',
            config: { query: 'subject:Invoice label:INBOX' },
          },
        },
        {
          id: 'node-2',
          type: 'agentNode',
          position: { x: 380, y: 120 },
          data: {
            label: 'AI: Extract Invoice Data',
            nodeType: 'ai_agent',
            config: {
              prompt: 'Extract vendor name, invoice number, due date, and total amount in USD as JSON from the email body.',
              model: 'gemini-1.5-pro',
            },
          },
        },
        {
          id: 'node-3',
          type: 'integrationNode',
          position: { x: 700, y: 80 },
          data: {
            label: 'Sheets: Append Invoice Row',
            nodeType: 'google_sheets',
            provider: 'google-sheets',
            config: { spreadsheetId: 'invoices_2026', range: 'Sheet1!A:E' },
          },
        },
        {
          id: 'node-4',
          type: 'integrationNode',
          position: { x: 700, y: 260 },
          data: {
            label: 'Slack: Alert Finance Channel',
            nodeType: 'slack',
            provider: 'slack',
            config: { channel: '#finance-ops', message: 'New invoice processed: ${{node-2.total}} from {{node-2.vendor}}' },
          },
        },
      ],
      edges: [
        { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true },
        { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true },
        { id: 'e2-4', source: 'node-2', target: 'node-4', animated: true },
      ],
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      _id: 'wf_sample_2',
      id: 'wf_sample_2',
      name: 'Customer Support Triager & Discord Escalation',
      description: 'Classifies urgent customer complaints and auto-dispatches alerts to Discord on-call operators.',
      owner: 'default_operator',
      status: 'active',
      triggerConfig: { type: 'webhook' },
      version: 2,
      tags: ['support', 'ai', 'discord'],
      nodes: [
        {
          id: 'node-1',
          type: 'triggerNode',
          position: { x: 100, y: 200 },
          data: { label: 'Webhook: New Ticket', nodeType: 'trigger', config: { method: 'POST', path: '/webhook/tickets' } },
        },
        {
          id: 'node-2',
          type: 'agentNode',
          position: { x: 420, y: 200 },
          data: { label: 'AI: Sentiment & Urgency Triage', nodeType: 'ai_agent', config: { prompt: 'Classify priority as LOW, MEDIUM, or CRITICAL' } },
        },
        {
          id: 'node-3',
          type: 'integrationNode',
          position: { x: 750, y: 200 },
          data: { label: 'Discord: Emergency Alert', nodeType: 'discord', provider: 'discord', config: { channelId: '123456789', mentionRole: 'on-call' } },
        },
      ],
      edges: [
        { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true },
        { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true },
      ],
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  executions: [
    {
      _id: 'exec_sample_1',
      id: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      workflowSnapshot: {
        name: 'Invoice Email to Sheets & Slack',
        nodes: [
          { id: 'node-1', data: { label: 'Gmail: Invoice Received' } },
          { id: 'node-2', data: { label: 'AI: Extract Invoice Data' } },
          { id: 'node-3', data: { label: 'Sheets: Append Invoice Row' } },
          { id: 'node-4', data: { label: 'Slack: Alert Finance Channel' } },
        ],
      },
      status: 'COMPLETED',
      currentNode: 'node-4',
      startTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      endTime: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
      duration: 3840,
      inputs: { emailSubject: 'Invoice #84920 from Acme Corp', amount: 1450.0 },
      outputs: { sheetsRow: 42, slackMessageTs: '1724491200.000100', status: 'SUCCESS' },
      error: null,
      retryCount: 0,
      owner: 'default_operator',
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    },
  ],
  executionLogs: [
    {
      _id: 'log_1',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: null,
      agent: 'planner',
      level: 'info',
      message: 'Planner Agent analyzed graph topology: 4 steps planned with confidence 0.96.',
      metadata: { sequence: ['node-1', 'node-2', 'node-3', 'node-4'], confidence: 0.96 },
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
    {
      _id: 'log_2',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: 'node-1',
      agent: 'execution',
      level: 'info',
      message: 'Execution Agent received Gmail message: "Invoice #84920 from Acme Corp".',
      metadata: { provider: 'gmail' },
      timestamp: new Date(Date.now() - 1000 * 60 * 14.8).toISOString(),
    },
    {
      _id: 'log_3',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: 'node-2',
      agent: 'execution',
      level: 'info',
      message: 'Execution Agent extracted structured payload: vendor=Acme Corp, total=$1,450.00.',
      metadata: { vendor: 'Acme Corp', amount: 1450.0 },
      timestamp: new Date(Date.now() - 1000 * 60 * 14.5).toISOString(),
    },
    {
      _id: 'log_4',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: 'node-2',
      agent: 'validation',
      level: 'success',
      message: 'Validation Agent verified output schema: all required fields (vendor, total) present.',
      metadata: { isValid: true },
      timestamp: new Date(Date.now() - 1000 * 60 * 14.4).toISOString(),
    },
    {
      _id: 'log_5',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: 'node-3',
      agent: 'execution',
      level: 'info',
      message: 'Execution Agent appended row to Google Sheet "invoices_2026".',
      metadata: { row: 42 },
      timestamp: new Date(Date.now() - 1000 * 60 * 14.2).toISOString(),
    },
    {
      _id: 'log_6',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: 'node-4',
      agent: 'execution',
      level: 'info',
      message: 'Execution Agent posted alert to Slack channel #finance-ops.',
      metadata: { channel: '#finance-ops' },
      timestamp: new Date(Date.now() - 1000 * 60 * 14.1).toISOString(),
    },
    {
      _id: 'log_7',
      executionId: 'exec_sample_1',
      workflowId: 'wf_sample_1',
      nodeId: null,
      agent: 'monitoring',
      level: 'success',
      message: 'Monitoring Agent finalized run: execution COMPLETED in 3.84s with 0 retries.',
      metadata: { durationMs: 3840, status: 'COMPLETED' },
      timestamp: new Date(Date.now() - 1000 * 60 * 14.0).toISOString(),
    },
  ],
  integrations: [
    {
      _id: 'int_gmail',
      id: 'int_gmail',
      owner: 'default_operator',
      provider: 'gmail',
      isConnected: true,
      scopes: ['https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/gmail.readonly'],
      metadata: { email: 'ops.agentflow@gmail.com', accountName: 'Ops Primary' },
      updatedAt: new Date().toISOString(),
    },
    {
      _id: 'int_slack',
      id: 'int_slack',
      owner: 'default_operator',
      provider: 'slack',
      isConnected: true,
      scopes: ['chat:write', 'channels:read'],
      metadata: { workspace: 'Agentflow Workspace', defaultChannel: '#operations' },
      updatedAt: new Date().toISOString(),
    },
    {
      _id: 'int_discord',
      id: 'int_discord',
      owner: 'default_operator',
      provider: 'discord',
      isConnected: false,
      scopes: ['bot', 'messages.read'],
      metadata: {},
      updatedAt: new Date().toISOString(),
    },
    {
      _id: 'int_sheets',
      id: 'int_sheets',
      owner: 'default_operator',
      provider: 'google-sheets',
      isConnected: true,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      metadata: { accountEmail: 'ops.agentflow@gmail.com' },
      updatedAt: new Date().toISOString(),
    },
  ],
  notifications: [
    {
      _id: 'notif_1',
      id: 'notif_1',
      owner: 'default_operator',
      workflowId: 'wf_sample_1',
      executionId: 'exec_sample_1',
      type: 'success',
      title: 'Workflow Execution Completed',
      message: 'Invoice Email to Sheets & Slack completed successfully in 3.8s.',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
    },
    {
      _id: 'notif_2',
      id: 'notif_2',
      owner: 'default_operator',
      type: 'info',
      title: 'Platform Online',
      message: 'Agentic AI Automation Platform started in local development mode.',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
  ],
  agentMemories: [],
};

export const connectDatabase = async () => {
  if (!env.MONGO_URI) {
    console.log('⚡ [Database] MONGO_URI not configured. Running in high-performance In-Memory Fallback mode.');
    isConnected = false;
    return { connected: false, fallback: true };
  }

  try {
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('✅ [Database] MongoDB successfully connected.');
    return { connected: true, fallback: false };
  } catch (error) {
    isConnected = false;
    console.warn('⚠️ [Database] MongoDB connection failed; falling back to in-memory store.', error.message);
    return { connected: false, fallback: true };
  }
};

export const isDbConnected = () => isConnected;

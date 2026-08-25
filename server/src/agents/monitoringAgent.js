import { inMemoryStore, isDbConnected } from '../config/db.js';
import { emitExecutionEvent } from '../config/socket.js';
import { ExecutionLog } from '../models/ExecutionLog.js';

/**
 * Monitoring Agent
 * Emits real-time timeline events over Socket.IO and writes granular ExecutionLog rows.
 */
export const monitoringAgent = {
  async emitLog(executionId, workflowId, { agent, level = 'info', message, nodeId = null, metadata = {} }) {
    const timestamp = new Date().toISOString();

    const logEntry = {
      _id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      executionId,
      workflowId,
      nodeId,
      agent, // 'planner' | 'execution' | 'validation' | 'recovery' | 'monitoring'
      level, // 'info' | 'warning' | 'error' | 'success'
      message,
      metadata,
      timestamp,
    };

    // 1. Save to Database
    if (isDbConnected()) {
      try {
        await ExecutionLog.create({
          executionId,
          workflowId,
          nodeId,
          agent,
          level,
          message,
          metadata,
          timestamp: new Date(timestamp),
        });
      } catch (err) {
        console.warn('Failed to persist execution log to Mongo:', err.message);
      }
    } else {
      inMemoryStore.executionLogs.push(logEntry);
    }

    // 2. Broadcast Real-Time Event via Socket.IO
    emitExecutionEvent(executionId, {
      type: 'agent_log',
      executionId,
      workflowId,
      log: logEntry,
    });

    return logEntry;
  },
};

export default monitoringAgent;

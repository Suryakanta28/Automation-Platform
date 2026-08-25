import { inMemoryStore, isDbConnected } from '../config/db.js';
import { Execution } from '../models/Execution.js';
import { ExecutionLog } from '../models/ExecutionLog.js';
import { workflowService } from './workflowService.js';
import { executionQueue } from '../queues/executionQueue.js';
import { orchestrator } from '../agents/orchestrator.js';

export const executionService = {
  async triggerExecution(workflowId, inputs = {}, owner = 'default_operator') {
    const workflow = await workflowService.getWorkflow(workflowId, owner);
    if (!workflow) {
      const error = new Error('Workflow not found');
      error.statusCode = 404;
      throw error;
    }

    const workflowSnapshot = {
      _id: workflow._id || workflow.id,
      name: workflow.name,
      description: workflow.description,
      nodes: workflow.nodes || [],
      edges: workflow.edges || [],
      triggerConfig: workflow.triggerConfig,
      version: workflow.version,
    };

    let executionRecord;

    if (isDbConnected()) {
      executionRecord = await Execution.create({
        workflowId: String(workflow._id || workflow.id),
        workflowSnapshot,
        status: 'PENDING',
        inputs,
        owner,
        startTime: new Date(),
      });
    } else {
      executionRecord = {
        _id: `exec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        id: `exec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        workflowId: String(workflow._id || workflow.id),
        workflowSnapshot,
        status: 'PENDING',
        inputs,
        outputs: {},
        error: null,
        retryCount: 0,
        currentNode: null,
        owner,
        startTime: new Date().toISOString(),
        endTime: null,
        duration: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryStore.executions.unshift(executionRecord);
    }

    const executionId = String(executionRecord._id || executionRecord.id);

    // Enqueue background processing (BullMQ / In-Memory Worker)
    await executionQueue.addExecutionJob({
      executionId,
      workflowSnapshot,
      inputs,
      owner,
    });

    return executionRecord;
  },

  async listExecutions(owner, options = {}) {
    const { workflowId, status, page = 1, limit = 50 } = options;

    if (isDbConnected()) {
      const query = { owner };
      if (workflowId) query.workflowId = workflowId;
      if (status) query.status = status;

      const total = await Execution.countDocuments(query);
      const items = await Execution.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      return { items, total, page, limit };
    }

    let filtered = inMemoryStore.executions.filter((e) => e.owner === owner || e.owner === 'default_operator');
    if (workflowId) {
      filtered = filtered.filter((e) => e.workflowId === workflowId);
    }
    if (status) {
      filtered = filtered.filter((e) => e.status === status);
    }

    return {
      items: filtered.slice((page - 1) * limit, page * limit),
      total: filtered.length,
      page,
      limit,
    };
  },

  async getExecution(id, owner) {
    if (isDbConnected()) {
      return await Execution.findOne({ _id: id, owner });
    }
    return inMemoryStore.executions.find((e) => (e._id === id || e.id === id) && (e.owner === owner || e.owner === 'default_operator')) || null;
  },

  async getExecutionTimeline(executionId) {
    if (isDbConnected()) {
      return await ExecutionLog.find({ executionId }).sort({ timestamp: 1 });
    }
    return inMemoryStore.executionLogs
      .filter((log) => log.executionId === executionId)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  },

  async pauseExecution(executionId, owner) {
    const execution = await this.getExecution(executionId, owner);
    if (!execution) throw new Error('Execution not found');

    orchestrator.setExecutionSignal(executionId, 'pause');
    return { success: true, message: 'Pause signal sent to execution orchestrator.' };
  },

  async resumeExecution(executionId, owner) {
    const execution = await this.getExecution(executionId, owner);
    if (!execution) throw new Error('Execution not found');

    orchestrator.setExecutionSignal(executionId, 'resume');
    return { success: true, message: 'Resume signal sent to execution orchestrator.' };
  },

  async cancelExecution(executionId, owner) {
    const execution = await this.getExecution(executionId, owner);
    if (!execution) throw new Error('Execution not found');

    orchestrator.setExecutionSignal(executionId, 'cancel');
    return { success: true, message: 'Cancel signal sent to execution orchestrator.' };
  },
};

export default executionService;

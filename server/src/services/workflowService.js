import { inMemoryStore, isDbConnected } from '../config/db.js';
import { Workflow } from '../models/Workflow.js';
import { Execution } from '../models/Execution.js';

export const workflowService = {
  async listWorkflows(owner, options = {}) {
    const { search = '', tag = '', status = '', page = 1, limit = 50 } = options;

    if (isDbConnected()) {
      const query = { owner };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }
      if (tag) query.tags = tag;
      if (status) query.status = status;

      const total = await Workflow.countDocuments(query);
      const items = await Workflow.find(query)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      return { items, total, page, limit };
    }

    // In-memory fallback
    let filtered = inMemoryStore.workflows.filter((w) => w.owner === owner || w.owner === 'default_operator');
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter((w) => w.name.toLowerCase().includes(s) || (w.description || '').toLowerCase().includes(s));
    }
    if (tag) {
      filtered = filtered.filter((w) => (w.tags || []).includes(tag));
    }
    if (status) {
      filtered = filtered.filter((w) => w.status === status);
    }

    return {
      items: filtered.slice((page - 1) * limit, page * limit),
      total: filtered.length,
      page,
      limit,
    };
  },

  async getWorkflow(id, owner) {
    if (isDbConnected()) {
      return await Workflow.findOne({ _id: id, owner });
    }
    return inMemoryStore.workflows.find((w) => (w._id === id || w.id === id) && (w.owner === owner || w.owner === 'default_operator')) || null;
  },

  async createWorkflow(owner, payload) {
    const {
      name,
      description = '',
      status = 'draft',
      triggerConfig = { type: 'manual' },
      nodes = [],
      edges = [],
      tags = [],
    } = payload;

    if (isDbConnected()) {
      return await Workflow.create({
        name,
        description,
        owner,
        status,
        triggerConfig,
        nodes,
        edges,
        tags,
        version: 1,
      });
    }

    const newWorkflow = {
      _id: `wf_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      id: `wf_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      description,
      owner,
      status,
      triggerConfig,
      nodes,
      edges,
      version: 1,
      tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryStore.workflows.unshift(newWorkflow);
    return newWorkflow;
  },

  async updateWorkflow(id, owner, payload) {
    const { name, description, status, triggerConfig, nodes, edges, tags } = payload;

    if (isDbConnected()) {
      const existing = await Workflow.findOne({ _id: id, owner });
      if (!existing) return null;

      if (name !== undefined) existing.name = name;
      if (description !== undefined) existing.description = description;
      if (status !== undefined) existing.status = status;
      if (triggerConfig !== undefined) existing.triggerConfig = triggerConfig;
      if (nodes !== undefined) existing.nodes = nodes;
      if (edges !== undefined) existing.edges = edges;
      if (tags !== undefined) existing.tags = tags;
      existing.version = (existing.version || 1) + 1;

      return await existing.save();
    }

    const item = inMemoryStore.workflows.find((w) => (w._id === id || w.id === id) && (w.owner === owner || w.owner === 'default_operator'));
    if (!item) return null;

    if (name !== undefined) item.name = name;
    if (description !== undefined) item.description = description;
    if (status !== undefined) item.status = status;
    if (triggerConfig !== undefined) item.triggerConfig = triggerConfig;
    if (nodes !== undefined) item.nodes = nodes;
    if (edges !== undefined) item.edges = edges;
    if (tags !== undefined) item.tags = tags;
    item.version = (item.version || 1) + 1;
    item.updatedAt = new Date().toISOString();

    return item;
  },

  async duplicateWorkflow(id, owner) {
    const original = await this.getWorkflow(id, owner);
    if (!original) throw new Error('Workflow not found');

    const duplicatePayload = {
      name: `${original.name} (Copy)`,
      description: original.description,
      status: 'draft',
      triggerConfig: original.triggerConfig,
      nodes: original.nodes,
      edges: original.edges,
      tags: [...(original.tags || []), 'cloned'],
    };

    return await this.createWorkflow(owner, duplicatePayload);
  },

  async deleteWorkflow(id, owner) {
    if (isDbConnected()) {
      return await Workflow.findOneAndDelete({ _id: id, owner });
    }

    const initialLen = inMemoryStore.workflows.length;
    inMemoryStore.workflows = inMemoryStore.workflows.filter((w) => !((w._id === id || w.id === id) && (w.owner === owner || w.owner === 'default_operator')));
    return inMemoryStore.workflows.length < initialLen;
  },

  async getDashboardStats(owner) {
    let workflowsCount = 0;
    let activeWorkflowsCount = 0;
    let executionsCount = 0;
    let completedCount = 0;
    let failedCount = 0;
    let recentExecutions = [];

    if (isDbConnected()) {
      workflowsCount = await Workflow.countDocuments({ owner });
      activeWorkflowsCount = await Workflow.countDocuments({ owner, status: 'active' });
      executionsCount = await Execution.countDocuments({ owner });
      completedCount = await Execution.countDocuments({ owner, status: 'COMPLETED' });
      failedCount = await Execution.countDocuments({ owner, status: 'FAILED' });
      recentExecutions = await Execution.find({ owner }).sort({ createdAt: -1 }).limit(5);
    } else {
      const userWorkflows = inMemoryStore.workflows.filter((w) => w.owner === owner || w.owner === 'default_operator');
      const userExecutions = inMemoryStore.executions.filter((e) => e.owner === owner || e.owner === 'default_operator');

      workflowsCount = userWorkflows.length;
      activeWorkflowsCount = userWorkflows.filter((w) => w.status === 'active').length;
      executionsCount = userExecutions.length;
      completedCount = userExecutions.filter((e) => e.status === 'COMPLETED').length;
      failedCount = userExecutions.filter((e) => e.status === 'FAILED').length;
      recentExecutions = userExecutions.slice(0, 5);
    }

    const successRate = executionsCount > 0 ? Math.round((completedCount / executionsCount) * 100) : 100;

    return {
      metrics: {
        workflowsCount,
        activeWorkflowsCount,
        executionsCount,
        successRate: `${successRate}%`,
        failedCount,
      },
      recentExecutions,
    };
  },
};

export default workflowService;

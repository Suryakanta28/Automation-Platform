import { validationResult } from 'express-validator';
import { workflowService } from '../services/workflowService.js';
import { aiService } from '../services/aiService.js';
import { executionService } from '../services/executionService.js';

export const workflowController = {
  async getDashboardStats(req, res, next) {
    try {
      const stats = await workflowService.getDashboardStats(req.user.id);
      return res.json(stats);
    } catch (err) {
      next(err);
    }
  },

  async listWorkflows(req, res, next) {
    try {
      const { search, tag, status, page, limit } = req.query;
      const result = await workflowService.listWorkflows(req.user.id, {
        search,
        tag,
        status,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 50,
      });
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async createWorkflow(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const workflow = await workflowService.createWorkflow(req.user.id, req.body);
      return res.status(201).json(workflow);
    } catch (err) {
      next(err);
    }
  },

  async generateWorkflowFromPrompt(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { prompt } = req.body;
      const generated = await aiService.generateWorkflow(prompt, req.user.id);
      return res.json(generated);
    } catch (err) {
      next(err);
    }
  },

  async getWorkflow(req, res, next) {
    try {
      const workflow = await workflowService.getWorkflow(req.params.id, req.user.id);
      if (!workflow) {
        return res.status(404).json({ message: 'Workflow not found.' });
      }
      return res.json(workflow);
    } catch (err) {
      next(err);
    }
  },

  async updateWorkflow(req, res, next) {
    try {
      const updated = await workflowService.updateWorkflow(req.params.id, req.user.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Workflow not found.' });
      }
      return res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  async duplicateWorkflow(req, res, next) {
    try {
      const cloned = await workflowService.duplicateWorkflow(req.params.id, req.user.id);
      return res.status(201).json(cloned);
    } catch (err) {
      next(err);
    }
  },

  async executeWorkflow(req, res, next) {
    try {
      const execution = await executionService.triggerExecution(req.params.id, req.body.inputs || {}, req.user.id);
      return res.status(201).json(execution);
    } catch (err) {
      next(err);
    }
  },

  async deleteWorkflow(req, res, next) {
    try {
      const deleted = await workflowService.deleteWorkflow(req.params.id, req.user.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Workflow not found.' });
      }
      return res.json({ success: true, message: 'Workflow deleted.' });
    } catch (err) {
      next(err);
    }
  },
};

export default workflowController;

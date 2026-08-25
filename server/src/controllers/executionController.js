import { executionService } from '../services/executionService.js';

export const executionController = {
  async listExecutions(req, res, next) {
    try {
      const { workflowId, status, page, limit } = req.query;
      const result = await executionService.listExecutions(req.user.id, {
        workflowId,
        status,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 50,
      });
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getExecution(req, res, next) {
    try {
      const execution = await executionService.getExecution(req.params.id, req.user.id);
      if (!execution) {
        return res.status(404).json({ message: 'Execution run not found.' });
      }
      return res.json(execution);
    } catch (err) {
      next(err);
    }
  },

  async getExecutionTimeline(req, res, next) {
    try {
      const timeline = await executionService.getExecutionTimeline(req.params.id);
      return res.json({ executionId: req.params.id, logs: timeline });
    } catch (err) {
      next(err);
    }
  },

  async pauseExecution(req, res, next) {
    try {
      const result = await executionService.pauseExecution(req.params.id, req.user.id);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async resumeExecution(req, res, next) {
    try {
      const result = await executionService.resumeExecution(req.params.id, req.user.id);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async cancelExecution(req, res, next) {
    try {
      const result = await executionService.cancelExecution(req.params.id, req.user.id);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },
};

export default executionController;

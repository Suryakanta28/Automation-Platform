import express from 'express';
import { body } from 'express-validator';
import { workflowController } from '../controllers/workflowController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection to all workflow routes
router.use(protect);

router.get('/dashboard', workflowController.getDashboardStats);
router.get('/', workflowController.listWorkflows);
router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Workflow name is required.')],
  workflowController.createWorkflow
);
router.post(
  '/generate',
  [body('prompt').trim().notEmpty().withMessage('Prompt cannot be empty.')],
  workflowController.generateWorkflowFromPrompt
);
router.get('/:id', workflowController.getWorkflow);
router.put('/:id', workflowController.updateWorkflow);
router.post('/:id/duplicate', workflowController.duplicateWorkflow);
router.post('/:id/execute', workflowController.executeWorkflow);
router.delete('/:id', workflowController.deleteWorkflow);

export default router;

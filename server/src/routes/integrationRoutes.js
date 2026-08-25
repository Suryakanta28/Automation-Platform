import express from 'express';
import { integrationController } from '../controllers/integrationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public OAuth callbacks (external redirect)
router.get('/oauth/error', integrationController.oauthError);
router.get('/oauth/:provider/callback', integrationController.handleOAuthCallback);

// Protected routes
router.get('/', protect, integrationController.listIntegrations);
router.get('/status', protect, integrationController.getStatus);
router.get('/oauth/:provider/start', protect, integrationController.startOAuth);
router.post('/', protect, integrationController.saveManualIntegration);
router.post('/:provider/toggle', protect, integrationController.toggleStatus);

export default router;

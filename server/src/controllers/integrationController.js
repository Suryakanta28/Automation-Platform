import { integrationService } from '../services/integrationService.js';

export const integrationController = {
  async listIntegrations(req, res, next) {
    try {
      const integrations = await integrationService.listIntegrations(req.user.id);
      return res.json({ integrations });
    } catch (err) {
      next(err);
    }
  },

  async getStatus(req, res, next) {
    try {
      const health = await integrationService.checkHealth();
      return res.json(health);
    } catch (err) {
      next(err);
    }
  },

  async startOAuth(req, res, next) {
    try {
      const { provider } = req.params;
      const redirectUrl = integrationService.getOAuthUrl(provider);
      // For API clients, return the authorization URL
      if (req.query.json === 'true' || req.headers.accept?.includes('application/json')) {
        return res.json({ provider, url: redirectUrl });
      }
      return res.redirect(redirectUrl);
    } catch (err) {
      next(err);
    }
  },

  async handleOAuthCallback(req, res, next) {
    try {
      const { provider } = req.params;
      const { code } = req.query;

      // Complete OAuth connection
      await integrationService.handleOAuthCallback(provider, code, req.user?.id || 'default_operator');

      // Redirect back to integrations page in frontend
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/integrations?connected=${provider}`);
    } catch (err) {
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/integrations?error=${encodeURIComponent(err.message)}`);
    }
  },

  async oauthError(req, res) {
    return res.status(400).json({
      error: 'OAuth Authentication Failed',
      message: req.query.message || 'An error occurred while authenticating with the external provider.',
    });
  },

  async saveManualIntegration(req, res, next) {
    try {
      const { provider, apiKey, botToken, webhookUrl, metadata } = req.body;
      if (!provider) {
        return res.status(400).json({ message: 'Provider name is required.' });
      }

      const result = await integrationService.saveIntegration(req.user.id, provider, {
        isConnected: true,
        tokens: { apiKey, botToken, webhookUrl },
        metadata: metadata || {},
      });

      return res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async toggleStatus(req, res, next) {
    try {
      const { provider } = req.params;
      const { isConnected } = req.body;
      const updated = await integrationService.toggleIntegrationStatus(req.user.id, provider, Boolean(isConnected));
      return res.json(updated);
    } catch (err) {
      next(err);
    }
  },
};

export default integrationController;

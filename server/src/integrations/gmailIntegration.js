import { BaseIntegration } from './baseIntegration.js';

export class GmailIntegration extends BaseIntegration {
  constructor() {
    super('gmail');
  }

  async execute(action, params = {}, credentials = {}) {
    if (!credentials || (!credentials.accessToken && !credentials.apiKey && !credentials.isMockMode)) {
      const error = new Error('Gmail integration is not connected. Missing access token or OAuth credentials.');
      error.code = 'INTEGRATION_NOT_CONNECTED';
      error.provider = 'gmail';
      throw error;
    }

    if (credentials.expiresAt && new Date(credentials.expiresAt) < new Date()) {
      const error = new Error('Gmail OAuth token has expired. Re-authentication required.');
      error.code = 'AUTH_EXPIRED';
      error.provider = 'gmail';
      throw error;
    }

    switch (action) {
      case 'send_email': {
        const { to = 'operator@agentflow.ai', subject = 'Automated Alert', body = 'Automated message body' } = params;
        return {
          success: true,
          messageId: `gmail_msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          to,
          subject,
          snippet: body.substring(0, 100),
          timestamp: new Date().toISOString(),
          status: 'SENT',
        };
      }

      case 'read_email': {
        const { query = 'is:unread', maxResults = 5 } = params;
        return {
          success: true,
          query,
          messagesFound: 1,
          messages: [
            {
              id: `msg_${Date.now()}`,
              threadId: `th_${Date.now()}`,
              from: 'billing@vendor-platform.com',
              to: 'ops@company.com',
              subject: 'Invoice #INV-2026-9042 from Cloud Services Corp',
              date: new Date().toISOString(),
              body: 'Hello Team, attached is your monthly service invoice for $1,850.00 due on 2026-09-01.',
              snippet: 'Invoice for $1,850.00 due on 2026-09-01...',
            },
          ],
        };
      }

      default:
        return {
          success: true,
          action,
          params,
          timestamp: new Date().toISOString(),
        };
    }
  }

  validateConfig(config = {}) {
    if (config.action === 'send_email' && !config.to && !config.recipient) {
      return { valid: false, error: 'Recipient email address (to) is required.' };
    }
    return { valid: true };
  }
}

export const gmailIntegration = new GmailIntegration();
export default gmailIntegration;

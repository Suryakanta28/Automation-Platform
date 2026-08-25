/**
 * Base Integration Class
 * Every provider (Gmail, Slack, Discord, Google Sheets) extends this interface.
 */
export class BaseIntegration {
  constructor(providerName) {
    this.providerName = providerName;
  }

  async authenticate(credentials) {
    throw new Error(`authenticate() not implemented for provider ${this.providerName}`);
  }

  async execute(action, params = {}, credentials = {}) {
    throw new Error(`execute() not implemented for provider ${this.providerName}`);
  }

  validateConfig(config = {}) {
    return { valid: true };
  }

  async getStatus(credentials = {}) {
    return {
      provider: this.providerName,
      connected: Boolean(credentials && (credentials.accessToken || credentials.apiKey || credentials.botToken)),
      lastChecked: new Date().toISOString(),
    };
  }
}

export default BaseIntegration;

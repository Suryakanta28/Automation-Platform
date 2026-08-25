import { BaseIntegration } from './baseIntegration.js';

export class DiscordIntegration extends BaseIntegration {
  constructor() {
    super('discord');
  }

  async execute(action, params = {}, credentials = {}) {
    if (!credentials || (!credentials.accessToken && !credentials.botToken && !credentials.webhookUrl && !credentials.isMockMode)) {
      const error = new Error('Discord integration is not connected. Missing bot token or webhook URL.');
      error.code = 'INTEGRATION_NOT_CONNECTED';
      error.provider = 'discord';
      throw error;
    }

    switch (action) {
      case 'post_message':
      case 'send_message': {
        const { channelId = '123456789', content = 'Automated message from Agentflow AI', embeds } = params;
        return {
          success: true,
          id: `discord_msg_${Date.now()}`,
          channel_id: channelId,
          content,
          embeds: embeds || [],
          timestamp: new Date().toISOString(),
        };
      }

      case 'send_webhook': {
        const { content = 'Discord webhook notification' } = params;
        return {
          success: true,
          delivered: true,
          content,
          timestamp: new Date().toISOString(),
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
    if (!config.channelId && !config.webhookUrl) {
      return { valid: false, error: 'Discord channel ID or webhook URL is required.' };
    }
    return { valid: true };
  }
}

export const discordIntegration = new DiscordIntegration();
export default discordIntegration;

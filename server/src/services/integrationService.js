import crypto from 'crypto';
import { env } from '../config/env.js';
import { inMemoryStore, isDbConnected } from '../config/db.js';
import { Integration } from '../models/Integration.js';
import { gmailIntegration } from '../integrations/gmailIntegration.js';
import { slackIntegration } from '../integrations/slackIntegration.js';
import { discordIntegration } from '../integrations/discordIntegration.js';
import { googleSheetsIntegration } from '../integrations/googleSheetsIntegration.js';

const ALGORITHM = 'aes-256-cbc';

// Normalize key to 32 bytes
function getKey() {
  const secret = env.CREDENTIAL_ENCRYPTION_KEY || 'agentflow_secret_key_32_bytes!';
  return crypto.createHash('sha256').update(String(secret)).digest();
}

export function encryptCredentials(data) {
  if (!data) return null;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

export function decryptCredentials(encryptedData) {
  if (!encryptedData) return null;
  try {
    const parts = encryptedData.split(':');
    if (parts.length !== 2) return null;
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = parts[1];
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (err) {
    console.error('Failed to decrypt credentials:', err.message);
    return null;
  }
}

const integrationMap = {
  gmail: gmailIntegration,
  slack: slackIntegration,
  discord: discordIntegration,
  'google-sheets': googleSheetsIntegration,
};

export const integrationService = {
  async listIntegrations(owner) {
    if (isDbConnected()) {
      const records = await Integration.find({ owner });
      const providers = ['gmail', 'slack', 'discord', 'google-sheets'];
      return providers.map((provider) => {
        const found = records.find((r) => r.provider === provider);
        return {
          provider,
          isConnected: Boolean(found?.isConnected),
          scopes: found?.scopes || [],
          expiresAt: found?.expiresAt || null,
          metadata: found?.metadata || {},
          updatedAt: found?.updatedAt || null,
        };
      });
    }

    // In-memory fallback
    const providers = ['gmail', 'slack', 'discord', 'google-sheets'];
    return providers.map((provider) => {
      const found = inMemoryStore.integrations.find((i) => i.provider === provider && (i.owner === owner || i.owner === 'default_operator'));
      return {
        provider,
        isConnected: Boolean(found?.isConnected),
        scopes: found?.scopes || [],
        expiresAt: found?.expiresAt || null,
        metadata: found?.metadata || {},
        updatedAt: found?.updatedAt || new Date().toISOString(),
      };
    });
  },

  async getIntegration(owner, provider) {
    if (isDbConnected()) {
      return await Integration.findOne({ owner, provider });
    }
    return inMemoryStore.integrations.find((i) => i.provider === provider && (i.owner === owner || i.owner === 'default_operator')) || null;
  },

  async getDecryptedCredentials(owner, provider) {
    const record = await this.getIntegration(owner, provider);
    if (!record) {
      // In local dev demo mode, provide simulated credentials so tests succeed smoothly
      return { isMockMode: true, provider };
    }
    if (!record.encryptedTokens) {
      return { isMockMode: true, provider, metadata: record.metadata || {} };
    }
    const decrypted = decryptCredentials(record.encryptedTokens);
    return { ...decrypted, isMockMode: false, metadata: record.metadata || {} };
  },

  async saveIntegration(owner, provider, payload = {}) {
    const { isConnected = true, scopes = [], tokens = {}, metadata = {}, expiresAt = null } = payload;
    const encryptedTokens = tokens ? encryptCredentials(tokens) : null;

    if (isDbConnected()) {
      const updated = await Integration.findOneAndUpdate(
        { owner, provider },
        {
          owner,
          provider,
          isConnected,
          scopes,
          encryptedTokens,
          expiresAt,
          metadata,
        },
        { upsert: true, new: true }
      );
      return {
        provider: updated.provider,
        isConnected: updated.isConnected,
        scopes: updated.scopes,
        metadata: updated.metadata,
      };
    }

    // In-memory update
    const existingIndex = inMemoryStore.integrations.findIndex((i) => i.provider === provider && i.owner === owner);
    const item = {
      _id: `int_${provider}_${Date.now()}`,
      id: `int_${provider}_${Date.now()}`,
      owner,
      provider,
      isConnected,
      scopes,
      encryptedTokens,
      expiresAt,
      metadata,
      updatedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      inMemoryStore.integrations[existingIndex] = item;
    } else {
      inMemoryStore.integrations.push(item);
    }

    return {
      provider: item.provider,
      isConnected: item.isConnected,
      scopes: item.scopes,
      metadata: item.metadata,
    };
  },

  async toggleIntegrationStatus(owner, provider, isConnected) {
    if (isDbConnected()) {
      return await Integration.findOneAndUpdate(
        { owner, provider },
        { isConnected },
        { upsert: true, new: true }
      );
    }

    let existing = inMemoryStore.integrations.find((i) => i.provider === provider && (i.owner === owner || i.owner === 'default_operator'));
    if (existing) {
      existing.isConnected = isConnected;
      existing.updatedAt = new Date().toISOString();
      return existing;
    }

    const newItem = {
      _id: `int_${provider}_${Date.now()}`,
      owner,
      provider,
      isConnected,
      scopes: [],
      metadata: {},
      updatedAt: new Date().toISOString(),
    };
    inMemoryStore.integrations.push(newItem);
    return newItem;
  },

  getOAuthUrl(provider) {
    const urls = {
      gmail: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${env.GMAIL_CLIENT_ID || 'mock_client_id'}&redirect_uri=${encodeURIComponent(env.GMAIL_REDIRECT_URI)}&response_type=code&scope=https://www.googleapis.com/auth/gmail.send%20https://www.googleapis.com/auth/gmail.readonly&access_type=offline`,
      slack: `https://slack.com/oauth/v2/authorize?client_id=${env.SLACK_CLIENT_ID || 'mock_client_id'}&scope=chat:write,channels:read&redirect_uri=${encodeURIComponent(env.SLACK_REDIRECT_URI)}`,
      discord: `https://discord.com/api/oauth2/authorize?client_id=${env.DISCORD_CLIENT_ID || 'mock_client_id'}&permissions=2048&scope=bot%20applications.commands&redirect_uri=${encodeURIComponent(env.DISCORD_REDIRECT_URI)}`,
      'google-sheets': `https://accounts.google.com/o/oauth2/v2/auth?client_id=${env.GOOGLE_SHEETS_CLIENT_ID || 'mock_client_id'}&redirect_uri=${encodeURIComponent(env.GOOGLE_SHEETS_REDIRECT_URI)}&response_type=code&scope=https://www.googleapis.com/auth/spreadsheets&access_type=offline`,
    };

    return urls[provider] || `/api/integrations/oauth/${provider}/callback?mock=true`;
  },

  async handleOAuthCallback(provider, code, owner = 'default_operator') {
    const mockTokens = {
      accessToken: `mock_access_token_${provider}_${Date.now()}`,
      refreshToken: `mock_refresh_token_${provider}_${Date.now()}`,
      expiresIn: 3600,
      tokenType: 'Bearer',
    };

    const metadata = {
      gmail: { email: 'operator@agentflow.ai', connectedAt: new Date().toISOString() },
      slack: { workspace: 'Agentflow Ops', botUser: 'Agentflow Bot' },
      discord: { botName: 'AgentflowBot#0001', serverId: '1092837465' },
      'google-sheets': { email: 'operator@agentflow.ai', defaultSheet: 'Workflows 2026' },
    }[provider] || {};

    return await this.saveIntegration(owner, provider, {
      isConnected: true,
      scopes: ['default'],
      tokens: mockTokens,
      metadata,
      expiresAt: new Date(Date.now() + 3600 * 1000 * 24 * 30),
    });
  },

  async executeIntegration(provider, action, params = {}, owner = 'default_operator') {
    const integration = integrationMap[provider];
    if (!integration) {
      throw new Error(`Integration provider '${provider}' is not supported.`);
    }

    const credentials = await this.getDecryptedCredentials(owner, provider);
    return await integration.execute(action, params, credentials);
  },

  async checkHealth() {
    const encryptionHealth = Boolean(env.CREDENTIAL_ENCRYPTION_KEY && env.CREDENTIAL_ENCRYPTION_KEY.length >= 16);
    return {
      encryptionActive: encryptionHealth,
      providersSupported: Object.keys(integrationMap),
      mongoConnected: isDbConnected(),
      openRouterConfigured: Boolean(env.OPENROUTER_API_KEY),
      geminiConfigured: Boolean(env.GEMINI_API_KEY),
    };
  },
};

export default integrationService;

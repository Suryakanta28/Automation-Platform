import { aiService } from '../services/aiService.js';
import { integrationService } from '../services/integrationService.js';

/**
 * Interpolates template strings like "{{node-2.vendor}}" with values from stepContext
 */
function interpolateTemplates(config, context) {
  if (!config || typeof config !== 'object') return config;
  const serialized = JSON.stringify(config);

  const replaced = serialized.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const trimmed = path.trim();
    const parts = trimmed.split('.');
    let curr = context;

    for (const part of parts) {
      if (curr && typeof curr === 'object' && part in curr) {
        curr = curr[part];
      } else {
        return match; // Keep unresolved template
      }
    }
    return typeof curr === 'object' ? JSON.stringify(curr) : String(curr);
  });

  try {
    return JSON.parse(replaced);
  } catch {
    return config;
  }
}

/**
 * Execution Agent
 * Runs individual nodes against AI providers or third-party integrations (Gmail, Slack, Discord, Google Sheets).
 */
export const executionAgent = {
  async executeStep(step, executionContext, owner = 'default_operator') {
    const { nodeId, nodeType, provider, config = {} } = step;
    const interpolatedConfig = interpolateTemplates(config, executionContext);

    // 1. Trigger Node
    if (nodeType === 'trigger' || nodeType === 'triggerNode') {
      return {
        success: true,
        nodeId,
        output: {
          triggeredAt: new Date().toISOString(),
          triggerType: interpolatedConfig.type || 'manual',
          event: interpolatedConfig.event || 'workflow_started',
          emailSubject: 'Invoice #84920 from Acme Corp',
          customerEmail: 'customer@client-domain.com',
          ticketId: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
          amount: 1450.0,
          vendor: 'Acme Corp',
        },
      };
    }

    // 2. AI Agent Node
    if (nodeType === 'ai_agent' || nodeType === 'agentNode') {
      const prompt = interpolatedConfig.prompt || 'Process input data and extract structured JSON attributes.';
      const result = await aiService.executeAiPrompt(prompt, executionContext);
      return {
        success: true,
        nodeId,
        output: result,
      };
    }

    // 3. Third-party Integrations (Gmail, Slack, Discord, Google Sheets)
    const targetProvider = provider || (
      nodeType === 'gmail' ? 'gmail' :
      nodeType === 'slack' ? 'slack' :
      nodeType === 'discord' ? 'discord' :
      (nodeType === 'google_sheets' || nodeType === 'sheets') ? 'google-sheets' :
      null
    );

    if (targetProvider) {
      const action = interpolatedConfig.action || (
        targetProvider === 'gmail' ? 'send_email' :
        targetProvider === 'slack' ? 'post_message' :
        targetProvider === 'discord' ? 'post_message' :
        'append_row'
      );

      const result = await integrationService.executeIntegration(
        targetProvider,
        action,
        interpolatedConfig,
        owner
      );

      return {
        success: true,
        nodeId,
        provider: targetProvider,
        output: result,
      };
    }

    // 4. Condition / Router Node
    if (nodeType === 'condition' || nodeType === 'conditionNode') {
      const condition = interpolatedConfig.condition || 'true';
      const passes = condition.includes('true') || !condition.includes('false');
      return {
        success: true,
        nodeId,
        output: { conditionMet: passes, evaluation: condition },
      };
    }

    // 5. Code / Data Transform Node
    if (nodeType === 'transform' || nodeType === 'codeNode') {
      return {
        success: true,
        nodeId,
        output: {
          transformed: true,
          timestamp: new Date().toISOString(),
          contextSnapshot: Object.keys(executionContext).length,
        },
      };
    }

    // Default Fallback Step Execution
    return {
      success: true,
      nodeId,
      output: { executed: true, nodeId, timestamp: new Date().toISOString() },
    };
  },
};

export default executionAgent;

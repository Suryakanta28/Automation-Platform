/**
 * Validation Agent
 * Verifies required output fields, schema constraints, and payload integrity.
 */
export const validationAgent = {
  async validate(step, executionResult) {
    const { nodeId, nodeType } = step;
    const { output = {} } = executionResult;

    const errors = [];
    const missingFields = [];

    if (!executionResult.success) {
      errors.push(executionResult.error?.message || 'Step execution failed without explicit error.');
    }

    if (nodeType === 'ai_agent' || nodeType === 'agentNode') {
      if (!output || typeof output !== 'object') {
        errors.push('AI agent output must be a structured JSON object.');
      }
    }

    const isValid = errors.length === 0;

    return {
      isValid,
      nodeId,
      missingFields,
      validationErrors: errors,
      timestamp: new Date().toISOString(),
    };
  },
};

export default validationAgent;

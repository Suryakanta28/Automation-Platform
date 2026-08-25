/**
 * Recovery Agent
 * Classifies failures into standard failure codes:
 * - MISSING_FIELDS
 * - API_FAILURE
 * - AUTH_EXPIRED
 * - RATE_LIMIT
 * - TRANSIENT
 *
 * Decides action: 'retry_with_backoff' vs 'escalate'
 */
export const recoveryAgent = {
  classifyFailure(error) {
    const message = (error?.message || '').toLowerCase();
    const code = error?.code || '';

    if (code === 'AUTH_EXPIRED' || message.includes('auth expired') || message.includes('token expired') || message.includes('unauthorized')) {
      return {
        category: 'AUTH_EXPIRED',
        action: 'escalate',
        reason: 'OAuth credential has expired. Operator manual re-authentication is required.',
        backoffMs: 0,
      };
    }

    if (code === 'INTEGRATION_NOT_CONNECTED' || message.includes('not connected')) {
      return {
        category: 'AUTH_EXPIRED',
        action: 'escalate',
        reason: 'Required third-party integration is not connected.',
        backoffMs: 0,
      };
    }

    if (message.includes('rate limit') || message.includes('429') || message.includes('too many requests')) {
      return {
        category: 'RATE_LIMIT',
        action: 'retry_with_backoff',
        reason: 'Rate limit encountered from third-party provider.',
        backoffMs: 2000,
      };
    }

    if (message.includes('missing') || message.includes('required field') || message.includes('validation')) {
      return {
        category: 'MISSING_FIELDS',
        action: 'escalate',
        reason: 'Missing mandatory payload fields required by downstream node.',
        backoffMs: 0,
      };
    }

    if (message.includes('econnreset') || message.includes('timeout') || message.includes('503') || message.includes('502')) {
      return {
        category: 'TRANSIENT',
        action: 'retry_with_backoff',
        reason: 'Temporary network glitch or upstream service unavailability.',
        backoffMs: 1500,
      };
    }

    return {
      category: 'API_FAILURE',
      action: 'escalate',
      reason: error?.message || 'Unrecoverable API error during step execution.',
      backoffMs: 0,
    };
  },

  async handleFailure(step, error, currentRetryCount = 0, maxRetries = 2) {
    const classification = this.classifyFailure(error);

    if (classification.action === 'retry_with_backoff' && currentRetryCount < maxRetries) {
      const nextRetry = currentRetryCount + 1;
      const computedBackoff = classification.backoffMs * Math.pow(2, nextRetry - 1);

      return {
        decision: 'retry_with_backoff',
        category: classification.category,
        retryCount: nextRetry,
        backoffMs: computedBackoff,
        message: `Recovery Agent: Classified failure as ${classification.category}. Retrying step (attempt ${nextRetry}/${maxRetries}) with ${computedBackoff}ms backoff.`,
      };
    }

    return {
      decision: 'escalate',
      category: classification.category,
      retryCount: currentRetryCount,
      backoffMs: 0,
      message: `Recovery Agent: Classified failure as ${classification.category}. Escalated to operator: ${classification.reason}`,
    };
  },
};

export default recoveryAgent;

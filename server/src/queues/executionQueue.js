import { env } from '../config/env.js';
import { orchestrator } from '../agents/orchestrator.js';

let queue = null;
let isRedisAvailable = false;

// Attempt initializing BullMQ when Redis URL is provided
if (env.REDIS_URL) {
  try {
    const { Queue, Worker } = await import('bullmq');
    const IORedis = (await import('ioredis')).default;
    const connection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null, lazyConnect: true });

    await connection.connect();
    isRedisAvailable = true;

    queue = new Queue('workflow-executions', { connection });

    new Worker(
      'workflow-executions',
      async (job) => {
        const { executionId, workflowSnapshot, inputs, owner } = job.data;
        return await orchestrator.runWorkflow(executionId, workflowSnapshot, inputs, owner);
      },
      { connection }
    );

    console.log('✅ [Queue] BullMQ connected to Redis.');
  } catch (err) {
    console.warn('⚠️ [Queue] BullMQ Redis connection failed; falling back to in-memory queue processor.', err.message);
    isRedisAvailable = false;
  }
} else {
  console.log('⚡ [Queue] Redis not configured. Operating in in-memory execution queue mode.');
}

export const executionQueue = {
  isRedisQueue() {
    return isRedisAvailable && queue !== null;
  },

  async addExecutionJob({ executionId, workflowSnapshot, inputs = {}, owner = 'default_operator' }) {
    if (this.isRedisQueue()) {
      return await queue.add(`exec-${executionId}`, {
        executionId,
        workflowSnapshot,
        inputs,
        owner,
      });
    }

    // In-memory async execution queue worker
    setImmediate(async () => {
      try {
        await orchestrator.runWorkflow(executionId, workflowSnapshot, inputs, owner);
      } catch (err) {
        console.error(`In-memory execution failed for ${executionId}:`, err);
      }
    });

    return { id: `inmem_${executionId}`, status: 'QUEUED' };
  },
};

export default executionQueue;

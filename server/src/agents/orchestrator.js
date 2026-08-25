import { inMemoryStore, isDbConnected } from '../config/db.js';
import { emitExecutionEvent } from '../config/socket.js';
import { Execution } from '../models/Execution.js';
import { notificationService } from '../services/notificationService.js';
import { plannerAgent } from './plannerAgent.js';
import { executionAgent } from './executionAgent.js';
import { validationAgent } from './validationAgent.js';
import { recoveryAgent } from './recoveryAgent.js';
import { monitoringAgent } from './monitoringAgent.js';

// Check LangGraph availability
let isLangGraphAvailable = false;
try {
  // Check if langgraph packages exist
  await import('@langchain/langgraph');
  isLangGraphAvailable = true;
} catch {
  isLangGraphAvailable = false;
}

// Active execution controls map (for pause / resume / cancel signals)
const activeExecutions = new Map();

export const orchestrator = {
  getLangGraphStatus() {
    return isLangGraphAvailable ? 'available' : 'not-installed';
  },

  setExecutionSignal(executionId, signal) {
    // signal can be 'pause' | 'resume' | 'cancel'
    activeExecutions.set(executionId, signal);
  },

  async runWorkflow(executionId, workflowSnapshot, initialInputs = {}, owner = 'default_operator') {
    const workflowId = workflowSnapshot._id || workflowSnapshot.id || 'wf_dynamic';
    const startTime = Date.now();

    activeExecutions.set(executionId, 'running');

    // Helper to update execution state in DB / memory
    const updateExecutionState = async (updateFields) => {
      if (isDbConnected()) {
        await Execution.findOneAndUpdate(
          { _id: executionId },
          { ...updateFields, updatedAt: new Date() },
          { new: true }
        );
      } else {
        const item = inMemoryStore.executions.find((e) => e._id === executionId || e.id === executionId);
        if (item) {
          Object.assign(item, updateFields, { updatedAt: new Date().toISOString() });
        }
      }

      emitExecutionEvent(executionId, {
        type: 'execution_status',
        executionId,
        status: updateFields.status,
        currentNode: updateFields.currentNode,
        outputs: updateFields.outputs,
      });
    };

    try {
      // 1. Set Status to RUNNING
      await updateExecutionState({ status: 'RUNNING', startTime: new Date() });

      await monitoringAgent.emitLog(executionId, workflowId, {
        agent: 'monitoring',
        level: 'info',
        message: `Execution initiated. LangGraph substrate: ${this.getLangGraphStatus()}.`,
        metadata: { langGraph: this.getLangGraphStatus(), inputs: initialInputs },
      });

      // 2. PLANNER AGENT
      await monitoringAgent.emitLog(executionId, workflowId, {
        agent: 'planner',
        level: 'info',
        message: 'Planner Agent analyzing workflow topology and computing step dependencies...',
      });

      const planResult = await plannerAgent.plan(workflowSnapshot);

      if (planResult.error || !planResult.plan || planResult.plan.length === 0) {
        throw new Error(planResult.error || 'Planner Agent could not create an execution plan.');
      }

      await monitoringAgent.emitLog(executionId, workflowId, {
        agent: 'planner',
        level: 'success',
        message: `Planner Agent scheduled ${planResult.plan.length} steps with confidence score ${(planResult.confidenceScore * 100).toFixed(0)}%.`,
        metadata: {
          confidenceScore: planResult.confidenceScore,
          stepsCount: planResult.plan.length,
          plan: planResult.plan.map((s) => ({ stepIndex: s.stepIndex, nodeId: s.nodeId, label: s.label })),
        },
      });

      // Context accumulator across steps
      const executionContext = { ...initialInputs };
      let stepOutputs = {};

      // 3. EXECUTE STEPS SEQUENTIALLY
      for (const step of planResult.plan) {
        // Check for cancellation
        if (activeExecutions.get(executionId) === 'cancel') {
          await updateExecutionState({
            status: 'CANCELLED',
            endTime: new Date(),
            duration: Date.now() - startTime,
          });

          await monitoringAgent.emitLog(executionId, workflowId, {
            agent: 'monitoring',
            level: 'warning',
            message: 'Execution was cancelled by operator.',
            nodeId: step.nodeId,
          });

          return { status: 'CANCELLED', executionId };
        }

        // Check for pause
        while (activeExecutions.get(executionId) === 'pause') {
          await updateExecutionState({ status: 'PAUSED', currentNode: step.nodeId });
          await monitoringAgent.emitLog(executionId, workflowId, {
            agent: 'monitoring',
            level: 'warning',
            message: `Execution paused at step "${step.label}". Waiting for resume signal.`,
            nodeId: step.nodeId,
          });

          // Sleep 500ms and check again
          await new Promise((r) => setTimeout(r, 500));
        }

        await updateExecutionState({ currentNode: step.nodeId, status: 'RUNNING' });

        await monitoringAgent.emitLog(executionId, workflowId, {
          agent: 'execution',
          level: 'info',
          nodeId: step.nodeId,
          message: `Executing node "${step.label}" (${step.nodeType})...`,
        });

        // Step execution with recovery loop
        let stepSuccess = false;
        let stepResult = null;
        let retryCount = 0;
        const maxRetries = 2;

        while (!stepSuccess) {
          try {
            stepResult = await executionAgent.executeStep(step, executionContext, owner);

            // 4. VALIDATION AGENT
            const validation = await validationAgent.validate(step, stepResult);

            if (!validation.isValid) {
              const err = new Error(validation.validationErrors.join(', '));
              err.category = 'MISSING_FIELDS';
              throw err;
            }

            await monitoringAgent.emitLog(executionId, workflowId, {
              agent: 'validation',
              level: 'success',
              nodeId: step.nodeId,
              message: `Validation Agent verified step "${step.label}" output schema successfully.`,
              metadata: { isValid: true },
            });

            stepSuccess = true;
          } catch (error) {
            // 5. RECOVERY AGENT
            await monitoringAgent.emitLog(executionId, workflowId, {
              agent: 'recovery',
              level: 'warning',
              nodeId: step.nodeId,
              message: `Step "${step.label}" failed: ${error.message}. Analyzing remediation strategy...`,
            });

            const recoveryPlan = await recoveryAgent.handleFailure(step, error, retryCount, maxRetries);

            await monitoringAgent.emitLog(executionId, workflowId, {
              agent: 'recovery',
              level: recoveryPlan.decision === 'retry_with_backoff' ? 'warning' : 'error',
              nodeId: step.nodeId,
              message: recoveryPlan.message,
              metadata: recoveryPlan,
            });

            if (recoveryPlan.decision === 'retry_with_backoff') {
              retryCount = recoveryPlan.retryCount;
              await updateExecutionState({ status: 'RETRYING', retryCount });
              await new Promise((resolve) => setTimeout(resolve, recoveryPlan.backoffMs));
            } else {
              // Escalation: fail execution and notify operator
              throw error;
            }
          }
        }

        // Merge step output into context
        executionContext[step.nodeId] = stepResult.output;
        if (typeof stepResult.output === 'object') {
          Object.assign(executionContext, stepResult.output);
        }
        stepOutputs[step.nodeId] = stepResult.output;

        await monitoringAgent.emitLog(executionId, workflowId, {
          agent: 'execution',
          level: 'success',
          nodeId: step.nodeId,
          message: `Step "${step.label}" completed successfully.`,
          metadata: { outputSnippet: JSON.stringify(stepResult.output).substring(0, 120) },
        });

        // Small interval between steps for realistic streaming
        await new Promise((r) => setTimeout(r, 400));
      }

      // 6. SUCCESSFUL COMPLETION
      const totalDuration = Date.now() - startTime;
      await updateExecutionState({
        status: 'COMPLETED',
        currentNode: null,
        endTime: new Date(),
        duration: totalDuration,
        outputs: stepOutputs,
      });

      await monitoringAgent.emitLog(executionId, workflowId, {
        agent: 'monitoring',
        level: 'success',
        message: `Workflow completed successfully in ${(totalDuration / 1000).toFixed(2)}s across ${planResult.plan.length} steps.`,
        metadata: { duration: totalDuration, status: 'COMPLETED' },
      });

      await notificationService.createNotification(owner, {
        workflowId,
        executionId,
        type: 'success',
        title: 'Execution Completed',
        message: `Workflow "${workflowSnapshot.name}" finished in ${(totalDuration / 1000).toFixed(2)}s.`,
      });

      activeExecutions.delete(executionId);
      return { status: 'COMPLETED', executionId, outputs: stepOutputs, duration: totalDuration };
    } catch (fatalError) {
      const totalDuration = Date.now() - startTime;

      await updateExecutionState({
        status: 'FAILED',
        endTime: new Date(),
        duration: totalDuration,
        error: { message: fatalError.message, code: fatalError.code || 'EXECUTION_ERROR' },
      });

      await monitoringAgent.emitLog(executionId, workflowId, {
        agent: 'monitoring',
        level: 'error',
        message: `Workflow execution FAILED: ${fatalError.message}`,
        metadata: { error: fatalError.message },
      });

      await notificationService.createNotification(owner, {
        workflowId,
        executionId,
        type: 'failure',
        title: 'Workflow Execution Failed',
        message: `Workflow "${workflowSnapshot.name}" failed: ${fatalError.message}`,
      });

      activeExecutions.delete(executionId);
      return { status: 'FAILED', executionId, error: fatalError.message, duration: totalDuration };
    }
  },
};

export default orchestrator;

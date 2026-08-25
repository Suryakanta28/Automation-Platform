import React, { useMemo, useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { TriggerNode, AgentNode, IntegrationNode, ConditionNode } from './CustomNodes';
import useWorkflowStore from '../../store/workflowStore';
import useThemeStore from '../../store/themeStore';

export default function WorkflowCanvas({ className = '' }) {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    addNode,
  } = useWorkflowStore();

  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';

  const nodeTypes = useMemo(
    () => ({
      triggerNode: TriggerNode,
      trigger: TriggerNode,
      agentNode: AgentNode,
      ai_agent: AgentNode,
      integrationNode: IntegrationNode,
      gmail: IntegrationNode,
      slack: IntegrationNode,
      discord: IntegrationNode,
      google_sheets: IntegrationNode,
      sheets: IntegrationNode,
      conditionNode: ConditionNode,
      condition: ConditionNode,
    }),
    []
  );

  const onNodeClick = useCallback(
    (event, node) => {
      setSelectedNode(node);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const rawData = event.dataTransfer.getData('application/agentflow-node');
      if (!rawData) return;

      try {
        const item = JSON.parse(rawData);
        const bounds = event.currentTarget.getBoundingClientRect();
        const position = {
          x: event.clientX - bounds.left - 100,
          y: event.clientY - bounds.top - 40,
        };

        addNode({
          type: item.type,
          label: item.label,
          nodeType: item.nodeType,
          provider: item.provider,
          config: item.config || {},
          position,
        });
      } catch (err) {
        console.error('Error dropping node:', err);
      }
    },
    [addNode]
  );

  return (
    <div className={`relative h-full w-full bg-slate-100 dark:bg-slate-950 transition-colors ${className}`} onDrop={onDrop} onDragOver={onDragOver}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        className="agentflow-canvas"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color={isDark ? '#334155' : '#cbd5e1'}
        />
        <Controls className="!border-slate-200 dark:!border-slate-800 !bg-white/90 dark:!bg-slate-900/90 !fill-slate-600 dark:!fill-slate-300 !text-slate-600 dark:!text-slate-300 shadow-xl" />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === 'triggerNode' || node.type === 'trigger') return '#06b6d4';
            if (node.type === 'agentNode' || node.type === 'ai_agent') return '#8b5cf6';
            if (node.type === 'conditionNode' || node.type === 'condition') return '#f59e0b';
            return '#10b981';
          }}
          maskColor={isDark ? 'rgba(2, 6, 23, 0.75)' : 'rgba(241, 245, 249, 0.75)'}
          className="!border-slate-200 dark:!border-slate-800 !bg-white/90 dark:!bg-slate-900/90 shadow-xl rounded-xl overflow-hidden"
        />
      </ReactFlow>
    </div>
  );
}

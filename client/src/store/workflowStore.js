import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges, addEdge } from 'reactflow';

export const useWorkflowStore = create((set, get) => ({
  workflowId: null,
  name: 'Untitled Automation',
  description: '',
  status: 'draft',
  version: 1,
  tags: [],
  triggerConfig: { type: 'manual' },
  nodes: [],
  edges: [],
  selectedNode: null,
  isDirty: false,

  setWorkflowMeta: (meta) => set((state) => ({ ...state, ...meta, isDirty: true })),

  setNodes: (nodes) => set({ nodes, isDirty: true }),
  setEdges: (edges) => set({ edges, isDirty: true }),

  onNodesChange: (changes) =>
    set({
      nodes: applyNodeChanges(changes, get().nodes),
      isDirty: true,
    }),

  onEdgesChange: (changes) =>
    set({
      edges: applyEdgeChanges(changes, get().edges),
      isDirty: true,
    }),

  onConnect: (connection) =>
    set({
      edges: addEdge({ ...connection, animated: true, style: { stroke: '#06b6d4', strokeWidth: 2 } }, get().edges),
      isDirty: true,
    }),

  setSelectedNode: (node) => set({ selectedNode: node }),

  addNode: (nodeData) => {
    const { nodes } = get();
    const id = `node_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    const newNode = {
      id,
      type: nodeData.type || 'agentNode',
      position: nodeData.position || { x: 250 + nodes.length * 60, y: 150 + (nodes.length % 3) * 60 },
      data: {
        label: nodeData.label || 'New Step',
        nodeType: nodeData.nodeType || 'ai_agent',
        provider: nodeData.provider || null,
        config: nodeData.config || {},
        ...nodeData.data,
      },
    };

    set({
      nodes: [...nodes, newNode],
      selectedNode: newNode,
      isDirty: true,
    });
  },

  updateNodeConfig: (nodeId, updatedData) => {
    const { nodes, selectedNode } = get();
    const updatedNodes = nodes.map((node) => {
      if (node.id === nodeId) {
        const mergedData = { ...node.data, ...updatedData };
        return { ...node, data: mergedData };
      }
      return node;
    });

    const updatedSelected = selectedNode && selectedNode.id === nodeId
      ? { ...selectedNode, data: { ...selectedNode.data, ...updatedData } }
      : selectedNode;

    set({
      nodes: updatedNodes,
      selectedNode: updatedSelected,
      isDirty: true,
    });
  },

  deleteNode: (nodeId) => {
    const { nodes, edges, selectedNode } = get();
    set({
      nodes: nodes.filter((n) => n.id !== nodeId),
      edges: edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNode: selectedNode?.id === nodeId ? null : selectedNode,
      isDirty: true,
    });
  },

  loadWorkflow: (workflow) => {
    set({
      workflowId: workflow._id || workflow.id,
      name: workflow.name || 'Untitled Workflow',
      description: workflow.description || '',
      status: workflow.status || 'draft',
      version: workflow.version || 1,
      tags: workflow.tags || [],
      triggerConfig: workflow.triggerConfig || { type: 'manual' },
      nodes: workflow.nodes || [],
      edges: (workflow.edges || []).map((e) => ({ ...e, animated: true })),
      selectedNode: null,
      isDirty: false,
    });
  },

  resetCanvas: () => {
    set({
      workflowId: null,
      name: 'New Automation Workflow',
      description: '',
      status: 'draft',
      version: 1,
      tags: [],
      triggerConfig: { type: 'manual' },
      nodes: [],
      edges: [],
      selectedNode: null,
      isDirty: false,
    });
  },
}));

export default useWorkflowStore;

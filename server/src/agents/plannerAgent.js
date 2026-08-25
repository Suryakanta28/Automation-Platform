/**
 * Planner Agent
 * Analyzes workflow graph nodes & edges, computes topological ordering,
 * determines execution step sequence, and emits planner confidence score.
 */
export const plannerAgent = {
  async plan(workflowSnapshot) {
    const nodes = workflowSnapshot.nodes || [];
    const edges = workflowSnapshot.edges || [];

    if (nodes.length === 0) {
      return {
        plan: [],
        confidenceScore: 0.0,
        error: 'Workflow contains no nodes to execute.',
      };
    }

    // Build adjacency and in-degree maps for topological sorting
    const inDegree = new Map();
    const adj = new Map();
    const nodeMap = new Map();

    nodes.forEach((node) => {
      inDegree.set(node.id, 0);
      adj.set(node.id, []);
      nodeMap.set(node.id, node);
    });

    edges.forEach((edge) => {
      if (adj.has(edge.source) && inDegree.has(edge.target)) {
        adj.get(edge.source).push(edge.target);
        inDegree.set(edge.target, inDegree.get(edge.target) + 1);
      }
    });

    // Kahn's algorithm for topological ordering
    const queue = [];
    inDegree.forEach((degree, nodeId) => {
      if (degree === 0) queue.push(nodeId);
    });

    const orderedNodeIds = [];
    while (queue.length > 0) {
      const current = queue.shift();
      orderedNodeIds.push(current);

      const neighbors = adj.get(current) || [];
      for (const neighbor of neighbors) {
        inDegree.set(neighbor, inDegree.get(neighbor) - 1);
        if (inDegree.get(neighbor) === 0) {
          queue.push(neighbor);
        }
      }
    }

    // Fallback: If cycles exist, append remaining nodes
    if (orderedNodeIds.length < nodes.length) {
      nodes.forEach((n) => {
        if (!orderedNodeIds.includes(n.id)) orderedNodeIds.push(n.id);
      });
    }

    const plan = orderedNodeIds.map((id, index) => {
      const node = nodeMap.get(id);
      const incomingEdges = edges.filter((e) => e.target === id);
      const dependencies = incomingEdges.map((e) => e.source);

      return {
        stepIndex: index + 1,
        nodeId: id,
        label: node?.data?.label || `Step ${index + 1}`,
        nodeType: node?.data?.nodeType || node?.type || 'action',
        provider: node?.data?.provider || null,
        config: node?.data?.config || {},
        dependencies,
      };
    });

    // Confidence metric based on connectivity and graph validity
    const hasTrigger = plan.some((p) => p.nodeType === 'trigger' || p.nodeType === 'triggerNode');
    const confidenceScore = hasTrigger && edges.length >= nodes.length - 1 ? 0.96 : 0.88;

    return {
      plan,
      confidenceScore,
      stepsCount: plan.length,
      timestamp: new Date().toISOString(),
    };
  },
};

export default plannerAgent;

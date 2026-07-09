export class Graph {
  constructor() {
    this.adjacencyList = new Map();
    this.nodeDetails = new Map(); // Store metadata about the nodes (name, coords, etc.)
  }

  addNode(nodeId, details = {}) {
    if (!this.adjacencyList.has(nodeId)) {
      this.adjacencyList.set(nodeId, []);
      this.nodeDetails.set(nodeId, details);
    }
  }

  addEdge(node1, node2, weight) {
    if (!this.adjacencyList.has(node1)) this.addNode(node1);
    if (!this.adjacencyList.has(node2)) this.addNode(node2);

    // Check if edge already exists to prevent duplicate edges
    const exists1 = this.adjacencyList.get(node1).some(edge => edge.node === node2);
    if (!exists1) {
      this.adjacencyList.get(node1).push({ node: node2, weight });
    }

    const exists2 = this.adjacencyList.get(node2).some(edge => edge.node === node1);
    if (!exists2) {
      this.adjacencyList.get(node2).push({ node: node1, weight });
    }
  }

  getNeighbors(nodeId) {
    return this.adjacencyList.get(nodeId) || [];
  }

  getNodeDetails(nodeId) {
    return this.nodeDetails.get(nodeId) || null;
  }

  getNodes() {
    return Array.from(this.adjacencyList.keys());
  }

  getEdges() {
    const edges = [];
    const visited = new Set();
    
    for (const [node, neighbors] of this.adjacencyList.entries()) {
      for (const neighbor of neighbors) {
        const edgeId = [node, neighbor.node].sort().join("-");
        if (!visited.has(edgeId)) {
          visited.add(edgeId);
          edges.push({
            from: node,
            to: neighbor.node,
            weight: neighbor.weight,
          });
        }
      }
    }
    return edges;
  }
}

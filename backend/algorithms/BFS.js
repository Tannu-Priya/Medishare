/**
 * Breadth First Search to find the nearest pharmacy in the network having the requested medicine.
 * @param {Graph} graph - The custom Graph instance representing the network.
 * @param {string} startNode - The starting pharmacy node ID.
 * @param {Function} hasMedicinePredicate - Callback (storeId) => Promise<boolean> or boolean, returns if store has medicine.
 * @returns {Promise<object|null>} - Returns the nearest store details and path, or null if not found.
 */
export async function bfsFindNearest(graph, startNode, hasMedicinePredicate) {
  const queue = [startNode];
  const visited = new Set([startNode]);
  const parent = new Map(); // Track path: child -> parent

  while (queue.length > 0) {
    const currentNode = queue.shift();

    // Check if the current node (excluding start node itself, or including it depending on rules)
    // has the needed medicine.
    if (currentNode !== startNode) {
      const hasMed = await hasMedicinePredicate(currentNode);
      if (hasMed) {
        // Reconstruct path
        const path = [];
        let curr = currentNode;
        while (curr) {
          path.unshift(curr);
          curr = parent.get(curr);
        }
        return {
          storeId: currentNode,
          details: graph.getNodeDetails(currentNode),
          path,
        };
      }
    }

    const neighbors = graph.getNeighbors(currentNode);
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor.node)) {
        visited.add(neighbor.node);
        parent.set(neighbor.node, currentNode);
        queue.push(neighbor.node);
      }
    }
  }

  return null;
}

import { HashMap } from "../algorithms/HashMap.js";
import { MinHeap } from "../algorithms/MinHeap.js";
import { ArrayList } from "../algorithms/ArrayList.js";
import { binarySearch } from "../algorithms/BinarySearch.js";
import { mergeSort } from "../algorithms/MergeSort.js";
import { Queue } from "../algorithms/Queue.js";
import { Graph } from "../algorithms/Graph.js";
import { bfsFindNearest } from "../algorithms/BFS.js";
import { Stack } from "../algorithms/Stack.js";
import { HashSet } from "../algorithms/HashSet.js";

const runTest = (name, fn) => {
  try {
    fn();
    console.log(`✓ [PASS] ${name}`);
  } catch (error) {
    console.error(`✗ [FAIL] ${name}: ${error.message}`);
    console.error(error.stack);
  }
};

const assert = (condition, message = "Assertion failed") => {
  if (!condition) {
    throw new Error(message);
  }
};

console.log("Running Custom DSA Algorithms Test Suite...\n");

// 1. HashMap Test
runTest("HashMap operations", () => {
  const map = new HashMap();
  map.set("M001", "Paracetamol");
  map.set("M002", "Insulin");
  
  assert(map.get("M001") === "Paracetamol", "HashMap get M001 failed");
  assert(map.get("M002") === "Insulin", "HashMap get M002 failed");
  assert(map.has("M001") === true, "HashMap has M001 failed");
  
  map.delete("M001");
  assert(map.get("M001") === undefined, "HashMap delete failed");
  assert(map.size === 1, "HashMap size calculation failed");
});

// 2. MinHeap Test
runTest("MinHeap sorting priority", () => {
  const heap = new MinHeap((a, b) => a.val - b.val);
  heap.insert({ val: 20 });
  heap.insert({ val: 5 });
  heap.insert({ val: 15 });
  heap.insert({ val: 30 });

  assert(heap.peek().val === 5, "MinHeap peek failed");
  assert(heap.extractMin().val === 5, "MinHeap extractMin 1 failed");
  assert(heap.extractMin().val === 15, "MinHeap extractMin 2 failed");
  assert(heap.size() === 2, "MinHeap size failed");
});

// 3. ArrayList Test
runTest("ArrayList resizing and boundaries", () => {
  const list = new ArrayList(2);
  list.add("Item1");
  list.add("Item2");
  list.add("Item3"); // Should trigger resize

  assert(list.size() === 3, "ArrayList size failed");
  assert(list.get(0) === "Item1", "ArrayList get index 0 failed");
  assert(list.get(2) === "Item3", "ArrayList get index 2 failed");

  list.remove(1); // Remove Item2
  assert(list.size() === 2, "ArrayList size after remove failed");
  assert(list.get(1) === "Item3", "ArrayList shift failed");
});

// 4. MergeSort Test
runTest("MergeSort sorting correctness", () => {
  const arr = [5, 2, 9, 1, 5, 6];
  const sorted = mergeSort(arr, (a, b) => a - b);
  
  assert(sorted.join(",") === "1,2,5,5,6,9", `MergeSort failed: ${sorted.join(",")}`);
});

// 5. BinarySearch Test
runTest("BinarySearch lookup correctness", () => {
  const sorted = [1, 2, 5, 6, 9];
  
  const idxFound = binarySearch(sorted, 5);
  const idxNotFound = binarySearch(sorted, 10);

  assert(idxFound === 2, "BinarySearch failed to find existing element");
  assert(idxNotFound === -1, "BinarySearch returned index for non-existing element");
});

// 6. Queue Test
runTest("Queue FIFO ordering", () => {
  const q = new Queue();
  q.enqueue("req1");
  q.enqueue("req2");

  assert(q.peek() === "req1", "Queue peek failed");
  assert(q.dequeue() === "req1", "Queue dequeue 1 failed");
  assert(q.dequeue() === "req2", "Queue dequeue 2 failed");
  assert(q.isEmpty() === true, "Queue isEmpty failed");
});

// 7. Graph and BFS Test
runTest("Graph & BFS routing", async () => {
  const graph = new Graph();
  graph.addNode("A", { name: "Store A" });
  graph.addNode("B", { name: "Store B" });
  graph.addNode("C", { name: "Store C" });

  graph.addEdge("A", "B", 3);
  graph.addEdge("B", "C", 4);

  const neighbors = graph.getNeighbors("B");
  assert(neighbors.length === 2, "Graph edge neighbors failed");

  // Predicate: Store C has the medicine
  const predicate = (storeId) => storeId === "C";
  const result = await bfsFindNearest(graph, "A", predicate);

  assert(result !== null, "BFS failed to find destination");
  assert(result.storeId === "C", "BFS found wrong destination");
  assert(result.path.join("-") === "A-B-C", `BFS path wrong: ${result.path.join("-")}`);
});

// 8. Stack Test
runTest("Stack LIFO ordering", () => {
  const s = new Stack();
  s.push("action1");
  s.push("action2");

  assert(s.peek() === "action2", "Stack peek failed");
  assert(s.pop() === "action2", "Stack pop 1 failed");
  assert(s.pop() === "action1", "Stack pop 2 failed");
  assert(s.isEmpty() === true, "Stack isEmpty failed");
});

// 9. HashSet Test
runTest("HashSet duplicates check", () => {
  const set = new HashSet();
  set.add("A-B-M001");
  set.add("A-B-M001"); // Duplicate

  assert(set.size() === 1, "HashSet duplicate check failed");
  assert(set.has("A-B-M001") === true, "HashSet has failed");
  assert(set.has("A-B-M002") === false, "HashSet incorrect match");
});

console.log("\nDSA test suite execution complete.");

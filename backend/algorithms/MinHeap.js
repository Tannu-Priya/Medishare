export class MinHeap {
  constructor(compareFn = (a, b) => new Date(a.expiryDate) - new Date(b.expiryDate)) {
    this.heap = [];
    this.compare = compareFn;
  }

  getParentIndex(i) {
    return Math.floor((i - 1) / 2);
  }

  getLeftChildIndex(i) {
    return 2 * i + 1;
  }

  getRightChildIndex(i) {
    return 2 * i + 2;
  }

  swap(i1, i2) {
    const temp = this.heap[i1];
    this.heap[i1] = this.heap[i2];
    this.heap[i2] = temp;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.isEmpty() ? null : this.heap[0];
  }

  insert(value) {
    this.heap.push(value);
    this.heapifyUp(this.heap.length - 1);
  }

  heapifyUp(index) {
    let currentIndex = index;
    let parentIndex = this.getParentIndex(currentIndex);

    while (
      currentIndex > 0 &&
      this.compare(this.heap[currentIndex], this.heap[parentIndex]) < 0
    ) {
      this.swap(currentIndex, parentIndex);
      currentIndex = parentIndex;
      parentIndex = this.getParentIndex(currentIndex);
    }
  }

  extractMin() {
    if (this.isEmpty()) return null;
    if (this.heap.length === 1) return this.heap.pop();

    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);
    return min;
  }

  heapifyDown(index) {
    let currentIndex = index;
    let leftIndex = this.getLeftChildIndex(currentIndex);
    let rightIndex = this.getRightChildIndex(currentIndex);
    let smallestIndex = currentIndex;

    const length = this.heap.length;

    if (
      leftIndex < length &&
      this.compare(this.heap[leftIndex], this.heap[smallestIndex]) < 0
    ) {
      smallestIndex = leftIndex;
    }

    if (
      rightIndex < length &&
      this.compare(this.heap[rightIndex], this.heap[smallestIndex]) < 0
    ) {
      smallestIndex = rightIndex;
    }

    if (smallestIndex !== currentIndex) {
      this.swap(currentIndex, smallestIndex);
      this.heapifyDown(smallestIndex);
    }
  }
}

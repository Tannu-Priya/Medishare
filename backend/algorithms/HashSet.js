export class HashSet {
  constructor() {
    this.map = new Map();
  }

  add(value) {
    this.map.set(value, true);
  }

  has(value) {
    return this.map.has(value);
  }

  delete(value) {
    return this.map.delete(value);
  }

  clear() {
    this.map.clear();
  }

  size() {
    return this.map.size;
  }

  values() {
    return Array.from(this.map.keys());
  }
}

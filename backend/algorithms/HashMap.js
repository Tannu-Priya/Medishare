class HashNode {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.next = null;
  }
}

export class HashMap {
  constructor(capacity = 97) {
    this.capacity = capacity;
    this.buckets = new Array(capacity).fill(null);
    this.size = 0;
  }

  _hash(key) {
    let hashVal = 0;
    const stringKey = String(key);
    for (let i = 0; i < stringKey.length; i++) {
      hashVal = (hashVal * 31 + stringKey.charCodeAt(i)) % this.capacity;
    }
    return hashVal;
  }

  set(key, value) {
    const index = this._hash(key);
    let head = this.buckets[index];

    // Check if key already exists
    while (head !== null) {
      if (head.key === key) {
        head.value = value;
        return;
      }
      head = head.next;
    }

    // Insert new node at head of chain
    const newNode = new HashNode(key, value);
    newNode.next = this.buckets[index];
    this.buckets[index] = newNode;
    this.size++;
  }

  get(key) {
    const index = this._hash(key);
    let head = this.buckets[index];
    while (head !== null) {
      if (head.key === key) {
        return head.value;
      }
      head = head.next;
    }
    return undefined;
  }

  delete(key) {
    const index = this._hash(key);
    let head = this.buckets[index];
    let prev = null;

    while (head !== null) {
      if (head.key === key) {
        if (prev !== null) {
          prev.next = head.next;
        } else {
          this.buckets[index] = head.next;
        }
        this.size--;
        return true;
      }
      prev = head;
      head = head.next;
    }
    return false;
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  clear() {
    this.buckets = new Array(this.capacity).fill(null);
    this.size = 0;
  }

  values() {
    const result = [];
    for (let i = 0; i < this.capacity; i++) {
      let head = this.buckets[i];
      while (head !== null) {
        result.push(head.value);
        head = head.next;
      }
    }
    return result;
  }
}

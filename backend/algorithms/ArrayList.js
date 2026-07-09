export class ArrayList {
  constructor(initialCapacity = 10) {
    this.capacity = initialCapacity;
    this.data = new Array(initialCapacity);
    this.length = 0;
  }

  add(value) {
    if (this.length === this.capacity) {
      this._resize(this.capacity * 2);
    }
    this.data[this.length] = value;
    this.length++;
  }

  get(index) {
    if (index < 0 || index >= this.length) {
      throw new RangeError("Index out of bounds");
    }
    return this.data[index];
  }

  set(index, value) {
    if (index < 0 || index >= this.length) {
      throw new RangeError("Index out of bounds");
    }
    this.data[index] = value;
  }

  remove(index) {
    if (index < 0 || index >= this.length) {
      throw new RangeError("Index out of bounds");
    }
    const removedValue = this.data[index];
    for (let i = index; i < this.length - 1; i++) {
      this.data[i] = this.data[i + 1];
    }
    this.data[this.length - 1] = undefined;
    this.length--;

    // Shrink if needed
    if (this.length > 0 && this.length <= this.capacity / 4) {
      this._resize(Math.max(10, Math.floor(this.capacity / 2)));
    }
    return removedValue;
  }

  size() {
    return this.length;
  }

  _resize(newCapacity) {
    const newData = new Array(newCapacity);
    for (let i = 0; i < this.length; i++) {
      newData[i] = this.data[i];
    }
    this.data = newData;
    this.capacity = newCapacity;
  }

  toArray() {
    const result = [];
    for (let i = 0; i < this.length; i++) {
      result.push(this.data[i]);
    }
    return result;
  }
}

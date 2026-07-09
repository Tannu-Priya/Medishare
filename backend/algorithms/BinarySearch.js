/**
 * Binary search implementation.
 * @param {Array} arr - The sorted array to search in.
 * @param {*} target - The value to look for.
 * @param {Function} keyExtractor - Function to extract the search key from array elements.
 * @returns {number} - The index of the element if found, otherwise -1.
 */
export function binarySearch(arr, target, keyExtractor = (item) => item) {
  let low = 0;
  let high = arr.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = keyExtractor(arr[mid]);

    if (midVal === target) {
      return mid;
    } else if (midVal < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}

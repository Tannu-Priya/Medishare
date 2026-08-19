import Medicine from "../models/Medicine.js";
import { HashMap } from "../algorithms/HashMap.js";
import { MinHeap } from "../algorithms/MinHeap.js";
import { ArrayList } from "../algorithms/ArrayList.js";
import { binarySearch } from "../algorithms/BinarySearch.js";
import { mergeSort } from "../algorithms/MergeSort.js";

// Helper to convert mongoose list to custom ArrayList
const toArrayList = (mongooseList) => {
  const list = new ArrayList(mongooseList.length + 5);
  for (let i = 0; i < mongooseList.length; i++) {
    list.add(mongooseList[i].toObject());
  }
  return list;
};

// Add Medicine
export const addMedicine = async (req, res) => {
  const { name, batchId, expiryDate, quantity, price } = req.body;

  try {
    const existing = await Medicine.findOne({ batchId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Batch ID already exists in system",
        error: { code: "BATCH_EXISTS" }
      });
    }

    const medicine = await Medicine.create({
      name,
      batchId,
      storeId: req.user._id,
      expiryDate,
      quantity,
      price,
      status: new Date(expiryDate) < new Date() ? "Expired" : "Available",
    });

    // Broadcast stock update
    try {
      const { broadcastEvent } = await import('../socket.js');
      broadcastEvent('stockUpdated', { medicineId: medicine._id, storeId: medicine.storeId, quantity: medicine.quantity });
    } catch (err) {
      console.error('Failed to broadcast stock update on addMedicine', err);
    }

    res.status(201).json({
      success: true,
      message: "Medicine added to inventory successfully",
      data: medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Update Medicine
export const updateMedicine = async (req, res) => {
  const { id } = req.params;
  const { name, expiryDate, quantity, price, status } = req.body;

  try {
    let medicine = await Medicine.findById(id);

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
        error: { code: "NOT_FOUND" }
      });
    }

    // Verify ownership
    if (medicine.storeId.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to modify this inventory",
        error: { code: "UNAUTHORIZED" }
      });
    }

    medicine.name = name || medicine.name;
    medicine.expiryDate = expiryDate || medicine.expiryDate;
    medicine.quantity = quantity !== undefined ? quantity : medicine.quantity;
    medicine.price = price !== undefined ? price : medicine.price;
    
    if (expiryDate) {
      medicine.status = new Date(expiryDate) < new Date() ? "Expired" : "Available";
    } else if (status) {
      medicine.status = status;
    }

    const updated = await medicine.save();

    // Broadcast stock update
    try {
      const { broadcastEvent } = await import('../socket.js');
      broadcastEvent('stockUpdated', { medicineId: updated._id, storeId: updated.storeId, quantity: updated.quantity });
    } catch (err) {
      console.error('Failed to broadcast stock update on updateMedicine', err);
    }

    res.json({
      success: true,
      message: "Medicine updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Delete Medicine
export const deleteMedicine = async (req, res) => {
  const { id } = req.params;

  try {
    const medicine = await Medicine.findById(id);

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
        error: { code: "NOT_FOUND" }
      });
    }

    // Verify ownership
    if (medicine.storeId.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to delete this inventory",
        error: { code: "UNAUTHORIZED" }
      });
    }

    await medicine.deleteOne();

    // Broadcast deletion/stock change
    try {
      const { broadcastEvent } = await import('../socket.js');
      broadcastEvent('stockRemoved', { medicineId: medicine._id, storeId: medicine.storeId });
    } catch (err) {
      console.error('Failed to broadcast stock removal', err);
    }

    res.json({
      success: true,
      message: "Medicine removed from inventory successfully",
      data: { id },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get Medicine List (using Custom ArrayList and MergeSort)
export const getMedicines = async (req, res) => {
  const { sortBy, search, status } = req.query;

  try {
    const query = { storeId: req.user._id };
    if (status) {
      query.status = status;
    }

    const rawMedicines = await Medicine.find(query);
    
    // 1. Wrap in custom ArrayList
    const arrayList = toArrayList(rawMedicines);
    let medicinesArr = arrayList.toArray();

    // 2. Perform search if requested
    if (search) {
      const searchLower = search.toLowerCase();
      medicinesArr = medicinesArr.filter(
        (m) =>
          m.name.toLowerCase().includes(searchLower) ||
          m.batchId.toLowerCase().includes(searchLower)
      );
    }

    // 3. Sort using custom MergeSort
    if (sortBy) {
      let compareFn;
      if (sortBy === "expiryDate") {
        compareFn = (a, b) => new Date(a.expiryDate) - new Date(b.expiryDate);
      } else if (sortBy === "quantity") {
        compareFn = (a, b) => a.quantity - b.quantity;
      } else if (sortBy === "price") {
        compareFn = (a, b) => a.price - b.price;
      } else {
        compareFn = (a, b) => a.name.localeCompare(b.name);
      }
      medicinesArr = mergeSort(medicinesArr, compareFn);
    }

    res.json({
      success: true,
      message: "Medicines retrieved",
      data: medicinesArr,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get Specific Medicine using Custom HashMap Lookup
export const getMedicineByBatch = async (req, res) => {
  const { batchId } = req.params;

  try {
    const rawMedicines = await Medicine.find({ storeId: req.user._id });
    
    // Index items in a custom HashMap for O(1) lookup
    const hashMap = new HashMap(rawMedicines.length * 2 + 1);
    rawMedicines.forEach((med) => {
      hashMap.set(med.batchId, med.toObject());
    });

    const match = hashMap.get(batchId);

    if (match) {
      res.json({
        success: true,
        message: "Medicine found",
        data: match,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Medicine not found",
        error: { code: "NOT_FOUND" }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Expiry Dashboard Stats (using MinHeap)
export const getExpiryDashboard = async (req, res) => {
  try {
    // Fetch all active medicines for this store
    const rawMedicines = await Medicine.find({
      storeId: req.user._id,
      status: "Available",
    });

    const today = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(today.getDate() + 30);

    const minHeap = new MinHeap((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    
    let criticalCount = 0; // < 15 days
    let warningCount = 0;  // 15 to 30 days
    let safeCount = 0;     // > 30 days
    let expiredCount = 0;  // Past expiry date

    rawMedicines.forEach((med) => {
      const expDate = new Date(med.expiryDate);
      const diffTime = expDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        expiredCount++;
      } else if (diffDays <= 15) {
        criticalCount++;
        minHeap.insert(med.toObject()); // insert critical
      } else if (diffDays <= 30) {
        warningCount++;
        minHeap.insert(med.toObject()); // insert warnings
      } else {
        safeCount++;
      }
    });

    // Extract sorted list from min-heap (nearest expiry dates first)
    const alertList = [];
    while (!minHeap.isEmpty()) {
      alertList.push(minHeap.extractMin());
    }

    res.json({
      success: true,
      message: "Expiry dashboard stats retrieved",
      data: {
        counts: {
          expired: expiredCount,
          critical: criticalCount,
          warning: warningCount,
          safe: safeCount,
          total: rawMedicines.length,
        },
        alerts: alertList, // Priority queue of expiring medicines (critical and warning)
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Low Stock Dashboard Stats (using MergeSort and BinarySearch)
export const getLowStockDashboard = async (req, res) => {
  const threshold = parseInt(req.query.threshold) || 20;

  try {
    const rawMedicines = await Medicine.find({
      storeId: req.user._id,
      status: "Available",
    });

    // 1. Sort by quantity using custom MergeSort
    const sorted = mergeSort(rawMedicines.map(m => m.toObject()), (a, b) => a.quantity - b.quantity);

    // 2. Identify the boundary where quantity <= threshold
    // We can use a linear scan or custom logic since we want all elements below threshold.
    // Let's use our custom binary search on quantities to show its capability!
    // We want to find the position of the first item exceeding the threshold.
    const lowStockItems = sorted.filter(item => item.quantity <= threshold);

    res.json({
      success: true,
      message: "Low stock items retrieved",
      data: {
        threshold,
        count: lowStockItems.length,
        items: lowStockItems,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Inventory Dashboard Core Statistics
export const getInventoryStats = async (req, res) => {
  try {
    const rawMedicines = await Medicine.find({ storeId: req.user._id });
    
    let totalMedicines = 0;
    let totalValue = 0;
    let expiredCount = 0;
    let criticalCount = 0; // Expiring in 30 days
    
    const today = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(today.getDate() + 30);

    rawMedicines.forEach(m => {
      if (m.status === "Available") {
        totalMedicines += m.quantity;
        totalValue += m.quantity * m.price;

        const expDate = new Date(m.expiryDate);
        if (expDate < today) {
          expiredCount++;
        } else if (expDate <= thirtyDaysLater) {
          criticalCount++;
        }
      } else if (m.status === "Expired") {
        expiredCount++;
      }
    });

    res.json({
      success: true,
      message: "Inventory dashboard stats",
      data: {
        totalMedicines,
        expiredMedicines: expiredCount,
        expiring30Days: criticalCount,
        totalValue,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Fast Search via Custom Binary Search
export const searchMedicineBinary = async (req, res) => {
  const { quantity } = req.query;

  try {
    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Search query 'quantity' is required for binary search demo",
        error: { code: "BAD_REQUEST" }
      });
    }

    const targetQty = parseInt(quantity);
    const rawMedicines = await Medicine.find({ storeId: req.user._id });

    // 1. Sort by quantity
    const sorted = mergeSort(rawMedicines.map(m => m.toObject()), (a, b) => a.quantity - b.quantity);

    // 2. Perform Binary Search
    const idx = binarySearch(sorted, targetQty, (m) => m.quantity);

    if (idx !== -1) {
      // Find all items with matching quantity nearby in the sorted array
      const matches = [sorted[idx]];
      let left = idx - 1;
      while (left >= 0 && sorted[left].quantity === targetQty) {
        matches.push(sorted[left]);
        left--;
      }
      let right = idx + 1;
      while (right < sorted.length && sorted[right].quantity === targetQty) {
        matches.push(sorted[right]);
        right++;
      }

      res.json({
        success: true,
        message: `Found medicines with quantity ${targetQty}`,
        data: matches,
      });
    } else {
      res.json({
        success: true,
        message: `No medicine found with exact quantity ${targetQty}`,
        data: [],
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

import TransferRequest from "../models/TransferRequest.js";
import Medicine from "../models/Medicine.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import Report from "../models/Report.js";
import { broadcastEvent, notifyNearby, emitToUser } from "../socket.js";

// Import Member 2 DSA
import { Queue } from "../algorithms/Queue.js";
import { Graph } from "../algorithms/Graph.js";
import { bfsFindNearest } from "../algorithms/BFS.js";
import { Stack } from "../algorithms/Stack.js";
import { HashSet } from "../algorithms/HashSet.js";

// Haversine formula to compute distance in km
const getDistanceKm = (loc1, loc2) => {
  const R = 6371; // Radius of Earth in km
  const dLat = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
  const dLon = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((loc1.latitude * Math.PI) / 180) *
      Math.cos((loc2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// Send Transfer Request
export const sendTransferRequest = async (req, res) => {
  const { toStoreId, medicineId, quantity } = req.body;
  const fromStoreId = req.user._id;

  try {
    const medicine = await Medicine.findById(medicineId);
    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
        error: { code: "NOT_FOUND" }
      });
    }

    if (medicine.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: "Insufficient quantity available in inventory",
        error: { code: "INSUFFICIENT_STOCK" }
      });
    }

    // 1. Fetch pending requests to check for duplicates using HashSet
    const pendingRequests = await TransferRequest.find({ status: "Pending" });
    const hashSet = new HashSet();
    pendingRequests.forEach((r) => {
      // Hash value format: fromStoreId-toStoreId-medicineId
      hashSet.add(`${r.fromStoreId}-${r.toStoreId}-${r.medicineId}`);
    });

    const newRequestHash = `${fromStoreId}-${toStoreId}-${medicineId}`;
    if (hashSet.has(newRequestHash)) {
      return res.status(400).json({
        success: false,
        message: "A duplicate pending transfer request already exists.",
        error: { code: "DUPLICATE_REQUEST" }
      });
    }

    // 2. Create the Request
    const count = await TransferRequest.countDocuments();
    const requestId = `REQ${101 + count}`;

    const newRequest = await TransferRequest.create({
      requestId,
      fromStoreId,
      toStoreId,
      medicineId,
      quantity,
      status: "Pending",
      history: [
        {
          by: fromStoreId,
          action: 'Created',
          note: req.body.note || '',
          at: Date.now(),
        },
      ],
    });

    // 3. Log Activity for Undo (LIFO Stack tracking)
    await ActivityLog.create({
      storeId: fromStoreId,
      action: "INITIATE_TRANSFER",
      details: `Initiated transfer request ${requestId} of ${quantity} units of ${medicine.name}`,
    });

    // 4. Create Notification for Recipient
    await Notification.create({
      userId: toStoreId,
      message: `${req.user.name} requested transfer of ${quantity} units of ${medicine.name}`,
      type: 'action',
      relatedRequestId: requestId,
    });

    // Emit real-time event for new transfer request
    try {
      emitToUser(toStoreId, 'newTransferRequest', {
        request: newRequest,
        toStoreId,
        fromStoreId,
        medicineId: medicineId,
      });
    } catch (err) {
      console.error("Failed to broadcast newTransferRequest", err);
    }

    // If this is an emergency request, notify nearby NGOs and Pharmacies
    try {
      if (req.body && req.body.isEmergency) {
        // Default radius 5km
        const radiusMeters = req.body.radiusMeters || 5000;
        // Find potential responders
        const responders = await User.find({ role: { $in: ["NGO", "Pharmacy"] } }).select("_id name location");

        // Persist notifications for those within radius and use notifyNearby to emit
        const nearby = [];
        for (const r of responders) {
          if (r.location && r.location.latitude && r.location.longitude) {
            const dKm = getDistanceKm(req.user.location, r.location);
            const dMeters = dKm * 1000;
            if (dMeters <= radiusMeters) {
              nearby.push(r);
              await Notification.create({ userId: r._id, message: `${req.user.name} raised an emergency request (${newRequest.requestId}) nearby.`, type: 'emergency', relatedRequestId: newRequest.requestId });
            }
          }
        }

        // Use socket helper to notify nearby connected sockets
        if (nearby.length > 0) {
          await notifyNearby(req.user.location, nearby, 'emergencyCreated', { request: newRequest, from: { id: req.user._id, name: req.user.name } }, radiusMeters);
        }
      }
    } catch (err) {
      console.error('Emergency notify error:', err);
    }

    res.status(201).json({
      success: true,
      message: "Transfer request sent successfully",
      data: newRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get Transfer Requests Queue (FIFO Queue)
export const getTransferQueue = async (req, res) => {
  const storeId = req.user._id;

  try {
    // Get incoming requests
    const rawIncoming = await TransferRequest.find({
      toStoreId: storeId,
      status: "Pending",
    })
      .populate("fromStoreId", "name role address location")
      .populate("medicineId", "name batchId expiryDate price");

    // Get outgoing requests
    const rawOutgoing = await TransferRequest.find({
      fromStoreId: storeId,
    })
      .populate("toStoreId", "name role address location")
      .populate("medicineId", "name batchId expiryDate price");

    // 1. Maintain pending incoming requests in a FIFO Queue
    const fifoQueue = new Queue();
    // Sort by createdAt ascending to ensure FIFO ordering
    const sortedIncoming = rawIncoming.sort((a, b) => a.createdAt - b.createdAt);
    sortedIncoming.forEach((req) => fifoQueue.enqueue(req.toObject()));

    res.json({
      success: true,
      message: "Transfer requests fetched",
      data: {
        incomingQueue: fifoQueue.toArray(), // FIFO Queue items
        outgoing: rawOutgoing,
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

// Process Transfer Request (Accept/Reject)
export const processTransferRequest = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'Accepted' or 'Rejected'

  try {
    const request = await TransferRequest.findById(id).populate("medicineId");
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Transfer request not found",
        error: { code: "NOT_FOUND" }
      });
    }

    if (request.toStoreId.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to process this request",
        error: { code: "UNAUTHORIZED" }
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Request is already processed: ${request.status}`,
        error: { code: "ALREADY_PROCESSED" }
      });
    }

    if (status === "Accepted") {
      // 1. Check medicine inventory availability
      const medicine = await Medicine.findById(request.medicineId._id);
      if (!medicine || medicine.quantity < request.quantity) {
        request.status = "Rejected";
        request.history = request.history || [];
        request.history.push({ by: req.user._id, action: 'Rejected', note: 'Sender insufficient inventory at acceptance time', at: Date.now() });
        await request.save();
        return res.status(400).json({
          success: false,
          message: "Sender no longer has sufficient inventory. Request automatically rejected.",
          error: { code: "INSUFFICIENT_SENDER_STOCK" }
        });
      }

      // 2. Perform Stock Transaction
      medicine.quantity -= request.quantity;
      if (medicine.quantity === 0) {
        medicine.status = "Transferred";
      }
      await medicine.save();

      // Check if recipient already has a batch of the same medicine. If so, update qty; else create new
      const recipientMed = await Medicine.findOne({
        storeId: request.toStoreId,
        name: medicine.name,
        status: "Available",
      });

      if (recipientMed) {
        recipientMed.quantity += request.quantity;
        await recipientMed.save();
      } else {
        await Medicine.create({
          name: medicine.name,
          batchId: `RX-${medicine.batchId}-${req.user._id.toString().slice(-4)}`,
          storeId: request.toStoreId,
          expiryDate: medicine.expiryDate,
          quantity: request.quantity,
          price: medicine.price,
          status: "Available",
        });
      }

      request.status = "Accepted";
      // record history entry with optional note
      request.history = request.history || [];
      request.history.push({ by: req.user._id, action: 'Accepted', note: req.body.note || '', at: Date.now() });
      await request.save();

      // Create Report showing "Saved/Redistributed" value
      await Report.create({
        title: `Redistribution Event - ${request.requestId}`,
        type: "Saved",
        storeId: request.toStoreId,
        data: {
          medicineName: medicine.name,
          quantity: request.quantity,
          valueSaved: request.quantity * medicine.price,
        },
      });

      // Log activity
      await ActivityLog.create({
        storeId: req.user._id,
        action: "ACCEPT_TRANSFER",
        details: `Accepted transfer request ${request.requestId} for ${request.quantity} units of ${medicine.name}`,
      });

      // Notify recipient
      await Notification.create({
        userId: request.fromStoreId,
        message: `${req.user.name} accepted your transfer request ${request.requestId}`,
        type: 'action',
        relatedRequestId: request.requestId,
      });

      // Notify via Socket.IO: inform requester and broadcast for dashboards
      try {
        // Target requester (the original sender)
        emitToUser(request.fromStoreId, 'requestStatusChanged', { request });
        // Global dashboards
        broadcastEvent('requestStatusChanged', { request });

        // Notify about stock change for the sender's inventory and broadcast
        emitToUser(request.fromStoreId, 'stockUpdated', { medicineId: medicine._id, storeId: medicine.storeId, quantity: medicine.quantity });
        broadcastEvent('stockUpdated', { medicineId: medicine._id, storeId: medicine.storeId, quantity: medicine.quantity });
      } catch (err) {
        console.error('Broadcast error after accepting request:', err);
      }

    } else {
      request.status = 'Rejected';
      request.history = request.history || [];
      request.history.push({ by: req.user._id, action: 'Rejected', note: req.body.note || '', at: Date.now() });
      await request.save();

      // Log activity
      await ActivityLog.create({
        storeId: req.user._id,
        action: 'REJECT_TRANSFER',
        details: `Rejected transfer request ${request.requestId}`,
      });

      // Notify requester about rejection
      await Notification.create({
        userId: request.fromStoreId,
        message: `${req.user.name} rejected your transfer request ${request.requestId}`,
        type: 'action',
        relatedRequestId: request.requestId,
      });

      try {
        emitToUser(request.fromStoreId, 'requestStatusChanged', { request });
        broadcastEvent('requestStatusChanged', { request });
      } catch (err) {
        console.error('Broadcast error after rejecting request:', err);
      }
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Undo Last Request Action (LIFO Stack operation)
export const undoLastAction = async (req, res) => {
  const storeId = req.user._id;

  try {
    // 1. Fetch all activity logs of the store
    const logs = await ActivityLog.find({ storeId }).sort({ timestamp: -1 });
    
    // 2. Load into a custom Stack (LIFO)
    const stack = new Stack();
    // We reverse so that the oldest is pushed first, and latest is at top
                emitToUser(request.fromStoreId, 'requestStatusChanged', { request });

    if (stack.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "No action history found to undo",
        error: { code: "NO_HISTORY" }
      });
    }

    const lastActionLog = stack.pop();

    if (lastActionLog.action !== "INITIATE_TRANSFER") {
      return res.status(400).json({
        success: false,
        message: `Cannot undo action of type: ${lastActionLog.action}. Only pending transfer initiations can be undone.`,
        error: { code: "CANNOT_UNDO" }
      });
    }

    // Extract Request ID from details
    const match = lastActionLog.details.match(/REQ\d+/);
    if (!match) {
      return res.status(500).json({
        success: false,
        message: "Unable to parse request ID from activity log",
        error: { code: "PARSE_ERROR" }
      });
    }

    const requestId = match[0];
    const request = await TransferRequest.findOne({ requestId });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Transfer request not found",
        error: { code: "NOT_FOUND" }
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot undo transfer request that is already processed (Current Status: ${request.status})`,
        error: { code: "ALREADY_PROCESSED" }
      });
    }

    // Delete the request and delete the log
    await request.deleteOne();
    await ActivityLog.findByIdAndDelete(lastActionLog._id);

    res.json({
      success: true,
      message: "Last transfer request successfully undone (cancelled).",
      data: { requestId },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get Nearby Pharmacies & Find Medicine (Graph and BFS)
export const getNearbyPharmacies = async (req, res) => {
  const storeId = req.user._id;
  const { medicineSearch } = req.query;

  try {
    // 1. Fetch all pharmacies from database
    const users = await User.find({}).select("-password");
    
    // 2. Build the Network Graph
    const graph = new Graph();
    users.forEach((u) => {
      graph.addNode(u._id.toString(), {
        id: u._id,
        name: u.name,
        role: u.role,
        address: u.address,
        location: u.location,
      });
    });

    // 3. Connect nodes with edges if distance <= 10 km
    for (let i = 0; i < users.length; i++) {
      for (let j = i + 1; j < users.length; j++) {
        const u1 = users[i];
        const u2 = users[j];
        const distance = getDistanceKm(u1.location, u2.location);

        if (distance <= 10) {
          // Connect edges
          graph.addEdge(u1._id.toString(), u2._id.toString(), parseFloat(distance.toFixed(2)));
        }
      }
    }

    let nearestSource = null;

    // 4. Run BFS if searching for a medicine
    if (medicineSearch) {
      const searchLower = medicineSearch.toLowerCase();

      // Check if a store has the medicine available
      const hasMedicinePredicate = async (candidateStoreId) => {
        const meds = await Medicine.find({
          storeId: candidateStoreId,
          status: "Available",
          quantity: { $gt: 0 },
        });
        return meds.some((m) => m.name.toLowerCase().includes(searchLower));
      };

      nearestSource = await bfsFindNearest(graph, storeId.toString(), hasMedicinePredicate);
      
      // If found, fetch matching medicines at that store to show options
      if (nearestSource) {
        const matchingMeds = await Medicine.find({
          storeId: nearestSource.storeId,
          status: "Available",
          quantity: { $gt: 0 },
        });
        nearestSource.medicines = matchingMeds.filter((m) =>
          m.name.toLowerCase().includes(searchLower)
        );
      }
    }

    res.json({
      success: true,
      message: "Nearby pharmacies network retrieved",
      data: {
        nodes: Array.from(graph.nodeDetails.values()),
        edges: graph.getEdges(),
        nearestSource,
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

// Notifications list
export const getNotifications = async (req, res) => {
  try {
    const list = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      message: "Notifications fetched",
      data: list,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Mark notifications as read
export const readNotifications = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.json({
      success: true,
      message: "Notifications marked as read",
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Mark a single notification as read
export const markNotificationRead = async (req, res) => {
  const { id } = req.params;
  try {
    const notif = await Notification.findById(id);
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found', error: { code: 'NOT_FOUND' } });
    }
    if (notif.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized', error: { code: 'UNAUTHORIZED' } });
    }
    if (!notif.isRead) {
      notif.isRead = true;
      await notif.save();
    }
    res.json({ success: true, message: 'Notification marked read', data: notif });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: { code: 'SERVER_ERROR', details: error.message } });
  }
};

// Analytics & Reports API
export const getAnalyticsStats = async (req, res) => {
  const storeId = req.user._id;

  try {
    // 1. Fetch saved reports
    const savedReports = await Report.find({ storeId, type: "Saved" });
    const expiredReports = await Report.find({ storeId, type: "Expired" });

    const totalValueSaved = savedReports.reduce((acc, curr) => acc + (curr.data.valueSaved || 0), 0);
    const totalQtySaved = savedReports.reduce((acc, curr) => acc + (curr.data.quantity || 0), 0);

    // 2. Fetch inventory values
    const meds = await Medicine.find({ storeId });
    const totalExpVal = meds
      .filter((m) => m.status === "Expired")
      .reduce((acc, curr) => acc + curr.quantity * curr.price, 0);

    res.json({
      success: true,
      message: "Analytics fetched",
      data: {
        totalValueSaved,
        totalQtySaved,
        totalExpiredValue: totalExpVal,
        savedReportItems: savedReports,
        expiredReportItems: expiredReports,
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

// Trigger report generation for expired medicines (Mock admin action)
export const generateExpiredReport = async (req, res) => {
  const storeId = req.user._id;

  try {
    const expiredMeds = await Medicine.find({ storeId, status: "Expired" });
    const totalVal = expiredMeds.reduce((acc, curr) => acc + curr.quantity * curr.price, 0);
    const totalQty = expiredMeds.reduce((acc, curr) => acc + curr.quantity, 0);

    const report = await Report.create({
      title: `Monthly Expired stock Report - ${new Date().toLocaleString("en-US", { month: "long" })}`,
      type: "Expired",
      storeId,
      data: {
        itemsCount: expiredMeds.length,
        totalQuantity: totalQty,
        totalValueLost: totalVal,
        details: expiredMeds.map((m) => ({ name: m.name, quantity: m.quantity, value: m.quantity * m.price })),
      },
    });

    res.status(201).json({
      success: true,
      message: "Expired medicine report generated successfully",
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get transfer request by requestId (e.g., REQ101)
export const getRequestByRequestId = async (req, res) => {
  const { requestId } = req.params;
  try {
    const request = await TransferRequest.findOne({ requestId })
      .populate('fromStoreId', 'name role location')
      .populate('toStoreId', 'name role location')
      .populate('medicineId');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found', error: { code: 'NOT_FOUND' } });
    }
    res.json({ success: true, message: 'Request fetched', data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error', error: { code: 'SERVER_ERROR', details: err.message } });
  }
};

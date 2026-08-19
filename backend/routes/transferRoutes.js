import express from "express";
import {
  sendTransferRequest,
  getTransferQueue,
  getRequestByRequestId,
  processTransferRequest,
  undoLastAction,
  getNearbyPharmacies,
  getNotifications,
  readNotifications,
  markNotificationRead,
  getAnalyticsStats,
  generateExpiredReport,
} from "../controllers/transferController.js";
import { protect } from "../middleware/authMiddleware.js";
import { sendTransferValidators, processTransferValidators, ensureCanProcessRequests } from "../middleware/validators.js";

const router = express.Router();

router.use(protect);

router.post("/requests", sendTransferValidators, sendTransferRequest);
router.get("/requests", getTransferQueue);
router.get("/requests/byRequestId/:requestId", getRequestByRequestId);
router.put("/requests/:id", processTransferValidators, ensureCanProcessRequests, processTransferRequest);
router.post("/undo", undoLastAction);
router.get("/nearby", getNearbyPharmacies);
router.get("/notifications", getNotifications);
router.put("/notifications/read", readNotifications);
router.put("/notifications/:id/read", markNotificationRead);
router.get("/analytics", getAnalyticsStats);
router.post("/reports/expired", generateExpiredReport);

export default router;

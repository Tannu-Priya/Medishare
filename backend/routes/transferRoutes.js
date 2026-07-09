import express from "express";
import {
  sendTransferRequest,
  getTransferQueue,
  processTransferRequest,
  undoLastAction,
  getNearbyPharmacies,
  getNotifications,
  readNotifications,
  getAnalyticsStats,
  generateExpiredReport,
} from "../controllers/transferController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/requests", sendTransferRequest);
router.get("/requests", getTransferQueue);
router.put("/requests/:id", processTransferRequest);
router.post("/undo", undoLastAction);
router.get("/nearby", getNearbyPharmacies);
router.get("/notifications", getNotifications);
router.put("/notifications/read", readNotifications);
router.get("/analytics", getAnalyticsStats);
router.post("/reports/expired", generateExpiredReport);

export default router;

import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getAdminMetrics,
  getAllUsers,
  updateUser,
  deleteUser,
  getAllMedicines,
  adminDeleteMedicine,
  getAllTransfers,
} from "../controllers/adminController.js";

const router = express.Router();

// Apply auth protection & admin only checks to all routes
router.use(protect);
router.use(adminOnly);

router.get("/metrics", getAdminMetrics);
router.get("/users", getAllUsers);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/medicines", getAllMedicines);
router.delete("/medicines/:id", adminDeleteMedicine);
router.get("/transfers", getAllTransfers);

export default router;

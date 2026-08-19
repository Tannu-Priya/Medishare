import express from "express";
import {
  addMedicine,
  updateMedicine,
  deleteMedicine,
  getMedicines,
  getMedicineByBatch,
  getExpiryDashboard,
  getLowStockDashboard,
  getInventoryStats,
  searchMedicineBinary,
} from "../controllers/medicineController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
import { addMedicineValidators, updateMedicineValidators } from "../middleware/validators.js";

router.post("/", addMedicineValidators, addMedicine);
router.get("/", getMedicines);
router.get("/stats", getInventoryStats);
router.get("/expiry", getExpiryDashboard);
router.get("/lowstock", getLowStockDashboard);
router.get("/search-qty", searchMedicineBinary);
router.get("/batch/:batchId", getMedicineByBatch);
router.put("/:id", updateMedicineValidators, updateMedicine);
router.delete("/:id", deleteMedicine);

export default router;

import express from "express";
import { register, login, getProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { registerValidators, loginValidators } from "../middleware/validators.js";

const router = express.Router();

router.post("/register", registerValidators, register);
router.post("/login", loginValidators, login);
router.get("/profile", protect, getProfile);

export default router;

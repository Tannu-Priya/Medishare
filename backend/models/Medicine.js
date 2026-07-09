import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  batchId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  storeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    required: true,
    enum: ["Available", "Expired", "Transferred"],
    default: "Available",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Medicine", medicineSchema);

import mongoose from "mongoose";

const transferRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    required: true,
    unique: true,
  },
  fromStoreId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  toStoreId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Medicine",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  status: {
    type: String,
    required: true,
    enum: ["Pending", "Accepted", "Rejected"],
    default: "Pending",
  },
  // history of actions (notes left when accepting/rejecting, or other status changes)
  history: [
    {
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      action: { type: String, enum: ['Created', 'Accepted', 'Rejected', 'Updated'], default: 'Created' },
      note: { type: String },
      at: { type: Date, default: Date.now },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("TransferRequest", transferRequestSchema);

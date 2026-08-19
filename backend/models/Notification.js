import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  // type/severity help the frontend decide presentation (toast priority, color)
  type: {
    type: String,
    enum: ['info','action','warning','emergency'],
    default: 'info'
  },
  // optional link to a related resource (e.g. transfer request id)
  relatedRequestId: {
    type: String,
    default: null,
  },
  isRead: {
    type: Boolean,
    required: true,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Notification", notificationSchema);

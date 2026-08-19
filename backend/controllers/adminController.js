import User from "../models/User.js";
import Medicine from "../models/Medicine.js";
import TransferRequest from "../models/TransferRequest.js";
import ActivityLog from "../models/ActivityLog.js";

// Get system metrics
export const getAdminMetrics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalMeds = await Medicine.countDocuments({});
    
    // Calculate total inventory value
    const allMeds = await Medicine.find({});
    const totalValue = allMeds.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0);
    
    const totalTransfers = await TransferRequest.countDocuments({});
    const pendingTransfers = await TransferRequest.countDocuments({ status: "Pending" });
    const acceptedTransfers = await TransferRequest.countDocuments({ status: "Accepted" });

    // Role breakdowns
    const rolesBreakdown = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } }
    ]);

    // Value saved through accepted transfers
    const savedReports = await TransferRequest.find({ status: "Accepted" }).populate("medicineId");
    const totalValueSaved = savedReports.reduce((acc, curr) => {
      if (curr.medicineId) {
        return acc + (curr.quantity * curr.medicineId.price);
      }
      return acc;
    }, 0);

    res.json({
      success: true,
      data: {
        counts: {
          users: totalUsers,
          medicines: totalMeds,
          inventoryValue: totalValue,
          transfers: totalTransfers,
          pendingTransfers,
          acceptedTransfers,
          valueSaved: totalValueSaved
        },
        rolesBreakdown,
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

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password").sort({ createdAt: -1 });
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Update user details (e.g. role, name, address)
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, role, address, latitude, longitude } = req.body;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    user.name = name || user.name;
    user.role = role || user.role;
    user.address = address || user.address;
    if (latitude !== undefined) user.location.latitude = parseFloat(latitude);
    if (longitude !== undefined) user.location.longitude = parseFloat(longitude);

    await user.save();

    res.json({
      success: true,
      message: "User updated successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Delete user / facility
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Delete associated medicines, transfer requests, notifications
    await Medicine.deleteMany({ storeId: id });
    await TransferRequest.deleteMany({
      $or: [{ fromStoreId: id }, { toStoreId: id }]
    });
    await user.deleteOne();

    res.json({
      success: true,
      message: "Facility and its inventory deleted successfully",
      data: { id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get all medicines system-wide
export const getAllMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({})
      .populate("storeId", "name role email address")
      .sort({ expiryDate: 1 });
    
    res.json({
      success: true,
      data: medicines
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Admin delete medicine override
export const adminDeleteMedicine = async (req, res) => {
  const { id } = req.params;

  try {
    const medicine = await Medicine.findById(id);
    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    await medicine.deleteOne();

    res.json({
      success: true,
      message: "Medicine deleted from system by admin override",
      data: { id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

// Get all transfer requests system-wide
export const getAllTransfers = async (req, res) => {
  try {
    const transfers = await TransferRequest.find({})
      .populate("fromStoreId", "name role")
      .populate("toStoreId", "name role")
      .populate("medicineId", "name batchId price")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: transfers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: { code: "SERVER_ERROR", details: error.message }
    });
  }
};

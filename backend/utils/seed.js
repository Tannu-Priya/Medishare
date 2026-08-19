import User from "../models/User.js";
import Medicine from "../models/Medicine.js";
import TransferRequest from "../models/TransferRequest.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import Report from "../models/Report.js";
import bcrypt from "bcryptjs";

export const seedDatabase = async () => {
  try {
    // Clear existing collection data
    await User.deleteMany({});
    await Medicine.deleteMany({});
    await TransferRequest.deleteMany({});
    await Notification.deleteMany({});
    await ActivityLog.deleteMany({});
    await Report.deleteMany({});

    console.log("Database cleared. Seeding initial network dataset...");

    // Password Hashing
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    // Create 5 sample facilities (within 10km bounds)
    const storesData = [
      {
        name: "System Administrator",
        email: "admin@medishare.com",
        password: hashedPassword,
        role: "Admin",
        address: "MediShare HQ, Tech Park",
        location: { latitude: 12.9716, longitude: 77.5946 },
      },
      {
        name: "City Care Pharmacy",
        email: "citycare@pharmacy.com",
        password: hashedPassword,
        role: "Pharmacy",
        address: "M.G. Road, Bangalore Central",
        location: { latitude: 12.9716, longitude: 77.5946 }, // Center
      },
      {
        name: "Healthy Life Pharmacy",
        email: "healthylife@pharmacy.com",
        password: hashedPassword,
        role: "Pharmacy",
        address: "Indiranagar, Bangalore East",
        location: { latitude: 12.9784, longitude: 77.6408 }, // ~5km East
      },
      {
        name: "MediPlus Store",
        email: "mediplus@pharmacy.com",
        password: hashedPassword,
        role: "Pharmacy",
        address: "Koramangala, Bangalore South",
        location: { latitude: 12.9352, longitude: 77.6245 }, // ~6km South-East
      },
      {
        name: "City Hospital",
        email: "city@hospital.com",
        password: hashedPassword,
        role: "Hospital",
        address: "Malleshwaram, Bangalore West",
        location: { latitude: 12.9984, longitude: 77.5714 }, // ~4km North-West
      },
      {
        name: "Health Care NGO",
        email: "admin@healthcarengo.org",
        password: hashedPassword,
        role: "NGO",
        address: "Hebbal, Bangalore North",
        location: { latitude: 13.0358, longitude: 77.5970 }, // ~7km North
      },
    ];

    const users = await User.create(storesData);
    console.log(`Seeded ${users.length} facilities successfully.`);

    // Map by name for easy ID lookup
    const storeMap = {};
    users.forEach((u) => {
      storeMap[u.name] = u._id;
    });

    // Seed Medicines across stores
    const today = new Date();
    
    const exp10Days = new Date(today);
    exp10Days.setDate(today.getDate() + 10); // Critical Expiry

    const exp20Days = new Date(today);
    exp20Days.setDate(today.getDate() + 20); // Warning Expiry

    const exp60Days = new Date(today);
    exp60Days.setDate(today.getDate() + 60); // Safe Expiry

    const expiredDate = new Date(today);
    expiredDate.setDate(today.getDate() - 5); // Expired

    const medicinesData = [
      // City Care Stock
      {
        name: "Azithromycin 500mg",
        batchId: "AZ1234",
        storeId: storeMap["City Care Pharmacy"],
        expiryDate: exp10Days,
        quantity: 20,
        price: 15,
        status: "Available",
      },
      {
        name: "Insulin Injection",
        batchId: "INS678",
        storeId: storeMap["City Care Pharmacy"],
        expiryDate: exp20Days,
        quantity: 15,
        price: 250,
        status: "Available",
      },
      {
        name: "Paracetamol 650mg",
        batchId: "PCM9101",
        storeId: storeMap["City Care Pharmacy"],
        expiryDate: exp60Days,
        quantity: 150,
        price: 2.5,
        status: "Available",
      },
      {
        name: "Amoxicillin 250mg",
        batchId: "AMX1121",
        storeId: storeMap["City Care Pharmacy"],
        expiryDate: expiredDate,
        quantity: 40,
        price: 8.5,
        status: "Expired",
      },

      // Healthy Life Stock (has Paracetamol & Azithromycin to show BFS source capability)
      {
        name: "Paracetamol 650mg",
        batchId: "PCM1002",
        storeId: storeMap["Healthy Life Pharmacy"],
        expiryDate: exp60Days,
        quantity: 500,
        price: 2.2,
        status: "Available",
      },
      {
        name: "Vitamin C Tablets",
        batchId: "VC3141",
        storeId: storeMap["Healthy Life Pharmacy"],
        expiryDate: exp60Days,
        quantity: 80,
        price: 3,
        status: "Available",
      },

      // MediPlus Stock (has Insulin to supply)
      {
        name: "Insulin Injection",
        batchId: "INS999",
        storeId: storeMap["MediPlus Store"],
        expiryDate: exp60Days,
        quantity: 100,
        price: 245,
        status: "Available",
      },

      // City Hospital Stock
      {
        name: "Amoxicillin 250mg",
        batchId: "AMX555",
        storeId: storeMap["City Hospital"],
        expiryDate: exp20Days,
        quantity: 200,
        price: 8.0,
        status: "Available",
      },
    ];

    const meds = await Medicine.create(medicinesData);
    console.log(`Seeded ${meds.length} medicines successfully.`);

    // Seed mock Transfer Request
    const sampleRequest = await TransferRequest.create({
      requestId: "REQ101",
      fromStoreId: storeMap["Healthy Life Pharmacy"],
      toStoreId: storeMap["City Care Pharmacy"],
      medicineId: meds.find(m => m.batchId === "PCM1002")._id,
      quantity: 100,
      status: "Pending",
    });

    // Seed mock notification
    await Notification.create({
      userId: storeMap["City Care Pharmacy"],
      message: "Healthy Life Pharmacy requested transfer of 100 units of Paracetamol 650mg",
    });

    // Seed mock Activity log
    await ActivityLog.create({
      storeId: storeMap["Healthy Life Pharmacy"],
      action: "INITIATE_TRANSFER",
      details: "Initiated transfer request REQ101 of 100 units of Paracetamol 650mg",
    });

    console.log("Database successfully seeded.");
    return true;
  } catch (error) {
    console.error("Seeding Error:", error);
    return false;
  }
};

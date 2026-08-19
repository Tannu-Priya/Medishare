import cron from "node-cron";
import nodemailer from "nodemailer";
import Medicine from "../models/Medicine.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// Helper to create mail transporter
const getMailTransporter = async () => {
  // If SMTP configurations are provided in environment
  if (process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Otherwise, use a real Ethereal SMTP test account for development
  try {
    const testAccount = await nodemailer.createTestAccount();
    console.log(`[Cron Expiry] Generated Ethereal SMTP test credentials: User="${testAccount.user}"`);
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } catch (error) {
    console.error("[Cron Expiry] Failed to create Ethereal SMTP test account, falling back to mock logger:", error.message);
    return null;
  }
};

// Check Expiries & Alert function
export const checkMedicineExpiries = async () => {
  console.log("[Cron Expiry] Running scheduled medicine expiry inspection...");
  
  try {
    const today = new Date();
    const fifteenDaysLater = new Date();
    fifteenDaysLater.setDate(today.getDate() + 15);
    
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(today.getDate() + 30);

    // Fetch all active available medicines
    const medicines = await Medicine.find({ status: "Available" }).populate("storeId");
    
    // Group medicines by pharmacy store
    const storeMeds = {};
    
    medicines.forEach((med) => {
      if (!med.storeId) return;
      const storeId = med.storeId._id.toString();
      if (!storeMeds[storeId]) {
        storeMeds[storeId] = {
          store: med.storeId,
          expired: [],
          critical: [], // <= 15 days
          warning: [],  // 15 - 30 days
        };
      }

      const expDate = new Date(med.expiryDate);
      if (expDate < today) {
        storeMeds[storeId].expired.push(med);
      } else if (expDate <= fifteenDaysLater) {
        storeMeds[storeId].critical.push(med);
      } else if (expDate <= thirtyDaysLater) {
        storeMeds[storeId].warning.push(med);
      }
    });

    const transporter = await getMailTransporter();

    // Process each store
    for (const storeId of Object.keys(storeMeds)) {
      const { store, expired, critical, warning } = storeMeds[storeId];
      const totalAlerts = expired.length + critical.length + warning.length;
      if (totalAlerts === 0) continue;

      console.log(`[Cron Expiry] Alerting ${store.name} (${store.email}) about ${totalAlerts} medicine(s)`);

      // 1. Create database notifications
      if (expired.length > 0) {
        // Automatically mark expired items as Expired status in DB
        for (const med of expired) {
          med.status = "Expired";
          await med.save();
        }
        await Notification.create({
          userId: store._id,
          message: `CRITICAL ALERT: ${expired.length} medicine batch(es) have expired and were removed from availability.`,
        });
      }

      if (critical.length > 0) {
        await Notification.create({
          userId: store._id,
          message: `CRITICAL WARNING: ${critical.length} medicine batch(es) expire in less than 15 days!`,
        });
      }

      if (warning.length > 0) {
        await Notification.create({
          userId: store._id,
          message: `Expiry Warning: ${warning.length} medicine batch(es) expire within 30 days.`,
        });
      }

      // 2. Build email report body
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #fafafa;">
          <h2 style="color: #0d9488; text-align: center; border-bottom: 2px solid #0d9488; padding-bottom: 10px;">MediShare Expiry Digest</h2>
          <p>Hello <strong>${store.name}</strong>,</p>
          <p>Our intelligent system detected inventory batches that require immediate attention. Details are listed below:</p>
          
          ${expired.length > 0 ? `
            <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 12px; margin-bottom: 15px; border-radius: 0 8px 8px 0;">
              <h3 style="color: #991b1b; margin-top: 0;">Expired Stock (${expired.length} item(s))</h3>
              <p style="font-size: 13px; color: #7f1d1d; margin: 0 0 8px 0;">These items have been updated to 'Expired' status and are hidden from sharing.</p>
              <ul style="font-size: 13px; color: #7f1d1d; margin: 0; padding-left: 20px;">
                ${expired.map(m => `<li><strong>${m.name}</strong> (Batch: ${m.batchId}) - Expired on ${new Date(m.expiryDate).toLocaleDateString()}</li>`).join("")}
              </ul>
            </div>
          ` : ""}

          ${critical.length > 0 ? `
            <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin-bottom: 15px; border-radius: 0 8px 8px 0;">
              <h3 style="color: #92400e; margin-top: 0;">Critical Expiries - Expiring within 15 Days (${critical.length} item(s))</h3>
              <ul style="font-size: 13px; color: #78350f; margin: 0; padding-left: 20px;">
                ${critical.map(m => `<li><strong>${m.name}</strong> (Batch: ${m.batchId}) - Expires ${new Date(m.expiryDate).toLocaleDateString()} (${m.quantity} units)</li>`).join("")}
              </ul>
            </div>
          ` : ""}

          ${warning.length > 0 ? `
            <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 12px; margin-bottom: 15px; border-radius: 0 8px 8px 0;">
              <h3 style="color: #065f46; margin-top: 0;">Warning Expiries - Expiring within 30 Days (${warning.length} item(s))</h3>
              <ul style="font-size: 13px; color: #064e3b; margin: 0; padding-left: 20px;">
                ${warning.map(m => `<li><strong>${m.name}</strong> (Batch: ${m.batchId}) - Expires ${new Date(m.expiryDate).toLocaleDateString()} (${m.quantity} units)</li>`).join("")}
              </ul>
            </div>
          ` : ""}

          <p style="font-size: 12px; color: #64748b; margin-top: 25px; text-align: center;">
            Please log into the <a href="http://localhost:5173" style="color: #0d9488; text-decoration: none; font-weight: bold;">MediShare Portal</a> to manage or redistribute these batches.
          </p>
        </div>
      `;

      // 3. Send email via transporter
      if (transporter) {
        try {
          const info = await transporter.sendMail({
            from: '"MediShare Support" <no-reply@medishare.org>',
            to: store.email,
            subject: `⚠️ MediShare: Medicine Expiry Alert Digest - Action Required`,
            html: emailHtml,
          });

          if (nodemailer.getTestMessageUrl(info)) {
            console.log(`[Cron Expiry] Mail sent successfully. View test mail at: ${nodemailer.getTestMessageUrl(info)}`);
          } else {
            console.log(`[Cron Expiry] Mail sent successfully to ${store.email} (MessageId: ${info.messageId})`);
          }
        } catch (mailErr) {
          console.error(`[Cron Expiry] Mail send failed for ${store.email}:`, mailErr.message);
        }
      } else {
        console.log(`[Cron Expiry Mock] Transporter not available. Compiled alert for ${store.email}:`);
        console.log(`- Expired: ${expired.map(m => m.name).join(", ")}`);
        console.log(`- Critical: ${critical.map(m => m.name).join(", ")}`);
        console.log(`- Warning: ${warning.map(m => m.name).join(", ")}`);
      }
    }
  } catch (error) {
    console.error("[Cron Expiry Error]:", error);
  }
};

// Initialize Scheduled Expiry Cron
export const initCronJobs = () => {
  // Run once daily at 00:00 (Midnight)
  cron.schedule("0 0 * * *", checkMedicineExpiries);
  console.log("[Cron Expiry] Scheduled daily inventory checks.");

  // Also run immediately on startup in development mode to demonstrate functionality
  if (process.env.NODE_ENV !== "production") {
    console.log("[Cron Expiry] Development mode: triggering check on startup...");
    // Run after a slight delay to ensure DB connects
    setTimeout(checkMedicineExpiries, 5000);
  }
};

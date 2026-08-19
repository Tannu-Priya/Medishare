import React, { useState, useEffect } from "react";
import API from "../services/api";
import {
  Users,
  Database,
  RefreshCw,
  TrendingUp,
  ShieldAlert,
  Trash2,
  AlertTriangle,
  UserCheck,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("metrics");
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Metrics
      const metRes = await API.get("/admin/metrics");
      if (metRes.data.success) {
        setMetrics(metRes.data.data);
      }

      // Fetch Users
      const userRes = await API.get("/admin/users");
      if (userRes.data.success) {
        setUsers(userRes.data.data);
      }

      // Fetch Medicines
      const medRes = await API.get("/admin/medicines");
      if (medRes.data.success) {
        setMedicines(medRes.data.data);
      }

      // Fetch Transfers
      const tranRes = await API.get("/admin/transfers");
      if (tranRes.data.success) {
        setTransfers(tranRes.data.data);
      }
    } catch (err) {
      console.error("Admin Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you absolutely sure you want to delete this facility? This will remove all associated inventories and requests.")) return;
    try {
      const res = await API.delete(`/admin/users/${userId}`);
      if (res.data.success) {
        setActionMessage("Facility deleted from system successfully.");
        fetchData();
      }
    } catch (err) {
      console.error(err);
      setActionMessage("Failed to delete facility.");
    }
  };

  const handleDeleteMedicine = async (medId) => {
    if (!window.confirm("Are you sure you want to delete this medicine batch?")) return;
    try {
      const res = await API.delete(`/admin/medicines/${medId}`);
      if (res.data.success) {
        setActionMessage("Medicine batch deleted successfully.");
        fetchData();
      }
    } catch (err) {
      console.error(err);
      setActionMessage("Failed to delete medicine.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  // Formatting chart data
  const chartData = metrics ? metrics.rolesBreakdown.map(r => ({
    name: r._id,
    Count: r.count
  })) : [];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-sm text-slate-200">System Admin Control Center</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Monitor decentralized platform nodes, review logs, audit system assets, and moderate member stores.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-3 py-1.5 border border-slate-800 text-[10px] rounded-xl hover:bg-slate-900 text-slate-300 font-bold transition"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Console
        </button>
      </div>

      {actionMessage && (
        <div className="p-3.5 bg-emerald-950/20 border border-emerald-800/40 text-emerald-300 text-xs rounded-xl flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            {actionMessage}
          </span>
          <button onClick={() => setActionMessage("")} className="text-[10px] font-bold text-slate-400 hover:text-slate-200">Dismiss</button>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex gap-2 border-b border-slate-900 pb-2 overflow-x-auto">
        {[
          { id: "metrics", label: "Metrics & Charts" },
          { id: "users", label: "Manage Facilities" },
          { id: "medicines", label: "Audit Inventory" },
          { id: "transfers", label: "Redistribution Pool" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === tab.id
                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === "metrics" && metrics && (
        <div className="space-y-6">
          {/* Key Statistics cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-4 rounded-xl border border-slate-900">
              <span className="text-[9px] text-slate-500 font-bold uppercase">Total Facilities</span>
              <p className="text-xl font-black text-slate-200 mt-1 flex items-center justify-between">
                {metrics.counts.users} <Users className="h-4 w-4 text-emerald-400" />
              </p>
            </div>
            <div className="glass-panel p-4 rounded-xl border border-slate-900">
              <span className="text-[9px] text-slate-500 font-bold uppercase">Global Stock Batches</span>
              <p className="text-xl font-black text-slate-200 mt-1 flex items-center justify-between">
                {metrics.counts.medicines} <Database className="h-4 w-4 text-teal-400" />
              </p>
            </div>
            <div className="glass-panel p-4 rounded-xl border border-slate-900">
              <span className="text-[9px] text-slate-500 font-bold uppercase">System Inventory Value</span>
              <p className="text-xl font-black text-slate-200 mt-1 flex items-center justify-between">
                ₹{metrics.counts.inventoryValue.toLocaleString()} <TrendingUp className="h-4 w-4 text-emerald-400" />
              </p>
            </div>
            <div className="glass-panel p-4 rounded-xl border border-slate-900">
              <span className="text-[9px] text-slate-500 font-bold uppercase">Total Value Saved</span>
              <p className="text-xl font-black text-emerald-400 mt-1 flex items-center justify-between">
                ₹{metrics.counts.valueSaved.toLocaleString()} <CheckCircle className="h-4 w-4 text-emerald-400" />
              </p>
            </div>
          </div>

          {/* Charts section */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-8 glass-panel p-5 rounded-2xl border border-slate-900 h-[300px]">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Facility Distribution By Role</h4>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px" }} />
                  <Bar dataKey="Count" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="md:col-span-4 glass-panel p-5 rounded-2xl border border-slate-900 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase">Redistribution Volume</h4>
              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Total Requested</span>
                  <span className="font-bold text-slate-200">{metrics.counts.transfers}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-t border-slate-900">
                  <span className="text-slate-400">Pending Approvals</span>
                  <span className="font-bold text-amber-400">{metrics.counts.pendingTransfers}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-t border-slate-900">
                  <span className="text-slate-400">Successfully Transferred</span>
                  <span className="font-bold text-emerald-400">{metrics.counts.acceptedTransfers}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="glass-panel rounded-2xl border border-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/50 text-slate-400 uppercase text-[9px] tracking-wider border-b border-slate-900">
                <tr>
                  <th className="p-4">Facility Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-900/20 transition">
                    <td className="p-4 font-bold text-slate-200">{u.name}</td>
                    <td className="p-4 text-slate-400">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === "Admin" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-800 text-slate-300"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 max-w-[200px] truncate">{u.address || "N/A"}</td>
                    <td className="p-4">
                      {u.role !== "Admin" ? (
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1.5 bg-rose-950/20 border border-rose-900/30 text-rose-400 rounded-lg hover:bg-rose-900/20 transition"
                          title="Delete Facility"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-600 font-mono">Protected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "medicines" && (
        <div className="glass-panel rounded-2xl border border-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/50 text-slate-400 uppercase text-[9px] tracking-wider border-b border-slate-900">
                <tr>
                  <th className="p-4">Medicine Name</th>
                  <th className="p-4">Batch ID</th>
                  <th className="p-4">Facility Owner</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Qty</th>
                  <th className="p-4">Expiry</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {medicines.map(m => (
                  <tr key={m._id} className="hover:bg-slate-900/20 transition">
                    <td className="p-4 font-bold text-slate-200">{m.name}</td>
                    <td className="p-4 text-slate-400 font-mono">{m.batchId}</td>
                    <td className="p-4 text-slate-400">{m.storeId?.name || "Unknown"}</td>
                    <td className="p-4 text-slate-400">₹{m.price}</td>
                    <td className="p-4 font-semibold text-slate-300">{m.quantity} units</td>
                    <td className="p-4 text-slate-400">{new Date(m.expiryDate).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        m.status === "Expired" ? "bg-rose-950/20 text-rose-400 border border-rose-900/30" : "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30"
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleDeleteMedicine(m._id)}
                        className="p-1.5 bg-rose-950/20 border border-rose-900/30 text-rose-400 rounded-lg hover:bg-rose-900/20 transition"
                        title="Delete Medicine"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "transfers" && (
        <div className="glass-panel rounded-2xl border border-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/50 text-slate-400 uppercase text-[9px] tracking-wider border-b border-slate-900">
                <tr>
                  <th className="p-4">Request ID</th>
                  <th className="p-4">From</th>
                  <th className="p-4">To</th>
                  <th className="p-4">Medicine Requested</th>
                  <th className="p-4">Qty</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {transfers.map(t => (
                  <tr key={t._id} className="hover:bg-slate-900/20 transition">
                    <td className="p-4 font-bold text-slate-200">{t.requestId}</td>
                    <td className="p-4 text-slate-400">{t.fromStoreId?.name}</td>
                    <td className="p-4 text-slate-400">{t.toStoreId?.name}</td>
                    <td className="p-4 text-slate-300 font-semibold">{t.medicineId?.name || "N/A"}</td>
                    <td className="p-4 text-slate-400">{t.quantity} units</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.status === "Pending" ? "bg-amber-950/20 text-amber-400 border border-amber-900/30" :
                        t.status === "Accepted" ? "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30" :
                        "bg-rose-950/20 text-rose-400 border border-rose-900/30"
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import {
  TrendingUp,
  AlertTriangle,
  Layers,
  DollarSign,
  Plus,
  RefreshCw,
  Search,
  Eye,
  CheckCircle,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalMedicines: 0,
    expiredMedicines: 0,
    expiring30Days: 0,
    totalValue: 0,
  });
  const [expiryData, setExpiryData] = useState({
    counts: { expired: 0, critical: 0, warning: 0, safe: 0, total: 0 },
    alerts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, expiryRes] = await Promise.all([
          API.get("/medicines/stats"),
          API.get("/medicines/expiry"),
        ]);
        if (statsRes.data.success) setStats(statsRes.data.data);
        if (expiryRes.data.success) setExpiryData(expiryRes.data.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const chartData = [
    { name: "Safe (>30 Days)", value: expiryData.counts.safe, color: "#10b981" },
    { name: "Warning (15-30 Days)", value: expiryData.counts.warning, color: "#f59e0b" },
    { name: "Critical (<15 Days)", value: expiryData.counts.critical, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Stock Items",
      value: stats.totalMedicines.toLocaleString(),
      desc: "Currently active units",
      icon: Layers,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/10",
    },
    {
      title: "Expiring in 30 Days",
      value: stats.expiring30Days,
      desc: "Requires urgent redistribution",
      icon: AlertTriangle,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/10",
    },
    {
      title: "Expired Medicines",
      value: stats.expiredMedicines,
      desc: "Must be disposed/returned",
      icon: AlertTriangle,
      color: "text-rose-400 bg-rose-500/10 border-rose-500/10",
    },
    {
      title: "Total Stock Value",
      value: `₹${stats.totalValue.toLocaleString()}`,
      desc: "Value of available stock",
      icon: DollarSign,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            Welcome back, <span className="text-emerald-400">{user.name}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Logistics hub status is active. Manage your stock below.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/inventory"
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl font-semibold hover:bg-slate-800 transition"
          >
            <Search className="h-4 w-4" />
            Browse Stock
          </Link>
          <Link
            to="/inventory"
            state={{ openAddModal: true }}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs rounded-xl font-bold hover:shadow-lg hover:shadow-emerald-500/10 transition"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`glass-panel border p-5 rounded-2xl flex items-center justify-between hover:scale-[1.01] transition-transform`}
            >
              <div>
                <p className="text-slate-400 text-xs font-semibold">{card.title}</p>
                <h3 className="text-2xl font-bold mt-2 text-slate-100">{card.value}</h3>
                <p className="text-[10px] text-slate-500 mt-1">{card.desc}</p>
              </div>
              <div className={`p-3.5 rounded-xl border ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main section splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Expiry Alerts Priority Queue (2 cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400">
                  Critical Expiry Queue
                </h3>
                <p className="text-[10px] text-slate-500 mt-1">
                  Sorted by nearest expiry date first (extracted from Min-Heap)
                </p>
              </div>
              <Link to="/expiry" className="text-xs text-emerald-400 hover:underline">
                View All Alerts
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-500 font-bold">
                    <th className="pb-3">Medicine Name</th>
                    <th className="pb-3">Batch ID</th>
                    <th className="pb-3">Expiry Date</th>
                    <th className="pb-3 text-right">Qty</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {expiryData.alerts.slice(0, 5).map((med, idx) => {
                    const days = Math.ceil((new Date(med.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={idx} className="hover:bg-slate-900/10">
                        <td className="py-3 font-semibold text-slate-200">{med.name}</td>
                        <td className="py-3 text-slate-400 font-mono">{med.batchId}</td>
                        <td className="py-3 text-slate-400">
                          {new Date(med.expiryDate).toLocaleDateString("en-GB")}
                        </td>
                        <td className="py-3 text-right font-medium text-slate-200">{med.quantity}</td>
                        <td className="py-3 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              days <= 15
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {days <= 15 ? "Critical" : "Warning"} ({days} days)
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {expiryData.alerts.length === 0 && (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-500">
                        No immediate expiry warnings. Good job!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Expiry status chart (1 col) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400 mb-6">
              Expiry Breakdown
            </h3>
            <div className="h-48 flex items-center justify-center relative">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#0f172a",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "8px",
                      }}
                      itemStyle={{ color: "#cbd5e1", fontSize: "11px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-slate-500 text-xs">No chart data available</div>
              )}
              {/* Overlay inside donut */}
              <div className="absolute text-center">
                <span className="text-2xl font-bold text-slate-100">
                  {expiryData.counts.total}
                </span>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Total</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Safe (&gt; 30 Days)
              </span>
              <span className="font-semibold text-slate-200">{expiryData.counts.safe}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span> Warning (15-30 Days)
              </span>
              <span className="font-semibold text-slate-200">{expiryData.counts.warning}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span> Critical (&lt; 15 Days)
              </span>
              <span className="font-semibold text-slate-200">{expiryData.counts.critical}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

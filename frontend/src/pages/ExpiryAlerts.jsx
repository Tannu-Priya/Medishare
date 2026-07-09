import React, { useState, useEffect } from "react";
import API from "../services/api";
import { AlertTriangle, Clock, ShieldAlert, Sparkles, RefreshCw } from "lucide-react";

export default function ExpiryAlerts() {
  const [expiryData, setExpiryData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchExpiryData = async () => {
    setLoading(true);
    try {
      const res = await API.get("/medicines/expiry");
      if (res.data.success) {
        setExpiryData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpiryData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  const { counts, alerts } = expiryData;

  const cardStats = [
    {
      title: "Expired",
      count: counts.expired,
      color: "border-slate-800 text-slate-400 bg-slate-900/40",
      desc: "Must be disposed immediately",
    },
    {
      title: "Critical (<15 Days)",
      count: counts.critical,
      color: "border-rose-500/20 text-rose-400 bg-rose-500/5",
      desc: "Requires urgent redistribution",
    },
    {
      title: "Warning (15-30 Days)",
      count: counts.warning,
      color: "border-amber-500/20 text-amber-400 bg-amber-500/5",
      desc: "Evaluate transfer options",
    },
    {
      title: "Safe (>30 Days)",
      count: counts.safe,
      color: "border-emerald-500/20 text-emerald-400 bg-emerald-500/5",
      desc: "Stock is in stable condition",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Cards breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardStats.map((stat, idx) => (
          <div key={idx} className={`glass-panel border p-5 rounded-2xl ${stat.color} space-y-1`}>
            <p className="text-[10px] uppercase font-bold tracking-wider opacity-80">{stat.title}</p>
            <h3 className="text-3xl font-extrabold">{stat.count}</h3>
            <p className="text-[10px] opacity-60 pt-1">{stat.desc}</p>
          </div>
        ))}
      </div>

      {/* Main Alert List */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400">
              Active Expiry Alerts Queue
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              Maintained as a custom priority queue (**Min-Heap**) sorted by urgency of expiration.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {alerts.map((med, index) => {
            const days = Math.ceil((new Date(med.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
            const isCritical = days <= 15;
            
            return (
              <div
                key={med._id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition hover:bg-slate-900/20 ${
                  isCritical
                    ? "bg-rose-950/10 border-rose-900/30"
                    : "bg-amber-950/10 border-amber-900/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg border ${
                    isCritical 
                      ? "text-rose-400 bg-rose-500/10 border-rose-500/20" 
                      : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                  }`}>
                    {isCritical ? <ShieldAlert className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200 text-sm">{med.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Batch ID: {med.batchId} • Price: ₹{med.price.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-row sm:flex-col items-end justify-between sm:justify-start w-full sm:w-auto border-t sm:border-t-0 border-slate-900 pt-3 sm:pt-0">
                  <span className="text-xs text-slate-400 sm:text-right">
                    Expiry: {new Date(med.expiryDate).toLocaleDateString("en-GB")}
                  </span>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs font-semibold text-slate-300">
                      Qty: {med.quantity}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isCritical
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {isCritical ? "Critical" : "Warning"} ({days} days)
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {alerts.length === 0 && (
            <div className="text-center py-12 text-slate-500 border border-dashed border-slate-900 rounded-xl flex flex-col items-center justify-center gap-2">
              <Sparkles className="h-8 w-8 text-emerald-400" />
              <p className="text-xs">No active expiry warnings found for available stock.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

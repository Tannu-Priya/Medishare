import React, { useState, useEffect } from "react";
import API from "../services/api";
import { AlertCircle, ArrowDownNarrowWide, RefreshCw, Sparkles } from "lucide-react";

export default function LowStock() {
  const [threshold, setThreshold] = useState(20);
  const [data, setData] = useState({ threshold: 20, count: 0, items: [] });
  const [loading, setLoading] = useState(true);

  const fetchLowStock = async () => {
    setLoading(true);
    try {
      const res = await API.get("/medicines/lowstock", {
        params: { threshold },
      });
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLowStock();
  }, [threshold]);

  return (
    <div className="space-y-6">
      {/* Configuration panel */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-sm text-slate-200">Configure Stock Alert Threshold</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Identify medicines with quantity below the threshold (sorted by stock level).
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs text-slate-400 whitespace-nowrap">Threshold Level:</label>
          <select
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value))}
            className="bg-slate-900 border border-slate-800 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 w-full sm:w-24 cursor-pointer"
          >
            <option value="10">10 units</option>
            <option value="20">20 units</option>
            <option value="50">50 units</option>
            <option value="100">100 units</option>
          </select>
        </div>
      </div>

      {/* Main warning card & table */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <ArrowDownNarrowWide className="h-4 w-4 text-emerald-400" />
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400">
              Low Stock Warnings ({data.count})
            </h3>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {data.items.map((med) => (
              <div
                key={med._id}
                className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl flex justify-between items-center hover:bg-slate-900/60 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200 text-sm">{med.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Batch ID: {med.batchId} • Expiry: {new Date(med.expiryDate).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <p className="text-xs text-slate-400">Current Stock:</p>
                  <p className="text-sm font-extrabold text-rose-400">{med.quantity} units</p>
                </div>
              </div>
            ))}

            {data.items.length === 0 && (
              <div className="text-center py-12 text-slate-500 border border-dashed border-slate-900 rounded-xl flex flex-col items-center justify-center gap-2">
                <Sparkles className="h-8 w-8 text-emerald-400" />
                <p className="text-xs">All products are stocked above {threshold} units.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

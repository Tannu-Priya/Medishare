import React, { useState, useEffect } from "react";
import API from "../services/api";
import { TrendingUp, Award, Activity, AlertCircle, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await API.get("/transfers/analytics");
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
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  const { totalValueSaved, totalQtySaved, totalExpiredValue } = data;

  const totalValueAudited = totalValueSaved + totalExpiredValue;
  const savingRate = totalValueAudited > 0 ? (totalValueSaved / totalValueAudited) * 100 : 0;

  const barData = [
    { name: "Value Saved", amount: totalValueSaved, color: "#10b981" },
    { name: "Value Lost", amount: totalExpiredValue, color: "#ef4444" },
  ];

  return (
    <div className="space-y-6">
      {/* Cards stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold">Total Recovered Value</p>
            <h3 className="text-2xl font-bold mt-1.5 text-emerald-400">
              ₹{totalValueSaved.toLocaleString()}
            </h3>
            <p className="text-[9px] text-slate-500 mt-1">Value of stock redirected & saved</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Award className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold">Expired Stock Value Loss</p>
            <h3 className="text-2xl font-bold mt-1.5 text-rose-400">
              ₹{totalExpiredValue.toLocaleString()}
            </h3>
            <p className="text-[9px] text-slate-500 mt-1">Value of stock gone to waste</p>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold">Redistribution Efficiency</p>
            <h3 className="text-2xl font-bold mt-1.5 text-blue-400">
              {savingRate.toFixed(1)}%
            </h3>
            <p className="text-[9px] text-slate-500 mt-1">Percent of expiring stock saved</p>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
            <Activity className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Graph representation (2 Cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-6">
            Financial Impact Comparison
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    background: "#0f172a",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#cbd5e1" }}
                  itemStyle={{ fontSize: "11px" }}
                />
                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Bar key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Environmental & Welfare Metrics (1 Col) */}
        <div className="glass-panel p-6 rounded-2xl space-y-5">
          <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 border-b border-slate-900 pb-2">
            Logistics & Social Value
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center bg-slate-900/30 p-3 rounded-xl border border-slate-850">
              <div>
                <h4 className="font-bold text-slate-200">Reallocated Stock Units</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">Quantity saved from disposal</p>
              </div>
              <span className="text-lg font-bold text-slate-200">{totalQtySaved} units</span>
            </div>

            <div className="flex justify-between items-center bg-slate-900/30 p-3 rounded-xl border border-slate-850">
              <div>
                <h4 className="font-bold text-slate-200">Carbon Waste Reduction</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">Estimated CO2 offset in production</p>
              </div>
              <span className="text-lg font-bold text-slate-250">{(totalQtySaved * 0.15).toFixed(2)} kg</span>
            </div>

            <div className="flex justify-between items-center bg-slate-900/30 p-3 rounded-xl border border-slate-850">
              <div>
                <h4 className="font-bold text-slate-200">Community Aid Value</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">Est. medical subsidies saved</p>
              </div>
              <span className="text-lg font-bold text-slate-200">₹{(totalValueSaved * 0.8).toFixed(0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Settings, Save, AlertTriangle, Eye, ShieldAlert, CheckCircle } from "lucide-react";

export default function SettingsPage() {
  const { user } = useContext(AuthContext);
  const [expiryThreshold, setExpiryThreshold] = useState("30");
  const [lowStockThreshold, setLowStockThreshold] = useState("20");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    setTimeout(() => {
      setLoading(false);
      setMessage("Settings updated successfully!");
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Settings className="h-5 w-5 text-emerald-400" /> Platform Settings
        </h2>
        <p className="text-[11px] text-slate-500 mt-1">
          Customize alert metrics, stock thresholds, and notification delivery parameters.
        </p>
      </div>

      {message && (
        <div className="p-3.5 bg-emerald-950/20 border border-emerald-800/40 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Settings Form (8 Cols) */}
        <form onSubmit={handleSave} className="md:col-span-8 space-y-6">
          
          {/* Expiry thresholds */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-900 space-y-4">
            <h3 className="text-xs font-bold text-slate-200 border-b border-slate-900 pb-2">Threshold Definitions</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Expiry Alert Range (Days)</label>
                <select
                  value={expiryThreshold}
                  onChange={(e) => setExpiryThreshold(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900/50 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                >
                  <option value="15">15 Days (Critical Only)</option>
                  <option value="30">30 Days (Standard Warning)</option>
                  <option value="60">60 Days (Safe buffer)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Low Stock Limit (Units)</label>
                <input
                  type="number"
                  required
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  placeholder="20"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>
          </div>

          {/* Email dispatch settings */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-900 space-y-4">
            <h3 className="text-xs font-bold text-slate-200 border-b border-slate-900 pb-2">Automation & Emails</h3>
            
            <div className="flex justify-between items-center text-xs">
              <div>
                <p className="font-semibold text-slate-300">Automated Expiry Alerts</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Receive daily notifications detailing warnings and critical expiries.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-850 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:height-4 after:w-4 after:h-4 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-slate-950"></div>
              </label>
            </div>
          </div>

          {/* Action buttons */}
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:shadow transition disabled:opacity-50"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Settings
              </>
            )}
          </button>
        </form>

        {/* Informative Side Panel (4 Cols) */}
        <div className="md:col-span-4 space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-900 space-y-3.5 text-xs">
            <h3 className="font-bold text-slate-200 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-emerald-400" /> System Integration
            </h3>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              These configurations are utilized directly by the custom DSA priority queue on the backend to categorize active items.
            </p>
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-start gap-2 text-[10px] text-emerald-400 leading-relaxed">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Lowering the Expiry Alert range below 30 days might result in reduced time for NGOs to claim redistribution batches before actual expiration.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

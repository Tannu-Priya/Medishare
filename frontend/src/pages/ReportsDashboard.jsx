import React, { useState, useEffect } from "react";
import API from "../services/api";
import { FileSpreadsheet, RefreshCw, FileText, Plus, ShieldAlert, CheckCircle } from "lucide-react";

export default function ReportsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await API.get("/transfers/analytics");
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateExpiredReport = async () => {
    setGenerating(true);
    setMessage("");
    try {
      const res = await API.post("/transfers/reports/expired");
      if (res.data.success) {
        setMessage("Expired medicine audit report generated successfully!");
        fetchReports();
      }
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.message || "Failed to generate report"}`);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-sm text-slate-200">Audit Reports Hub</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Access and generate regulatory reports for expired and saved medicine allocations.
          </p>
        </div>
        <button
          onClick={handleGenerateExpiredReport}
          disabled={generating}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:shadow transition"
        >
          {generating ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Audit Expired Stock
        </button>
      </div>

      {message && (
        <div className={`p-3.5 rounded-xl text-xs border ${
          message.startsWith("Error")
            ? "bg-rose-950/30 border-rose-800/40 text-rose-300"
            : "bg-emerald-950/20 border-emerald-800/40 text-emerald-300"
        }`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Reports List (1 Col) */}
        <div className="lg:col-span-1 glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-4 border-b border-slate-900 pb-2">
              Available Reports
            </h3>

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {/* Expired Stock Audits */}
              {analytics.expiredReportItems.map((report) => (
                <div
                  key={report._id}
                  onClick={() => setSelectedReport(report)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    selectedReport?._id === report._id
                      ? "bg-rose-950/20 border-rose-500/30"
                      : "bg-slate-900/20 border-slate-900 hover:bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="h-4 w-4 text-rose-400" />
                    <div className="overflow-hidden">
                      <div className="text-xs font-bold text-slate-200 truncate">{report.title}</div>
                      <span className="text-[9px] text-slate-500">
                        {new Date(report.createdAt).toLocaleDateString()} • Expired Audit
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Saved Stock Events */}
              {analytics.savedReportItems.map((report) => (
                <div
                  key={report._id}
                  onClick={() => setSelectedReport(report)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    selectedReport?._id === report._id
                      ? "bg-emerald-950/20 border-emerald-500/30"
                      : "bg-slate-900/20 border-slate-900 hover:bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    <div className="overflow-hidden">
                      <div className="text-xs font-bold text-slate-200 truncate">{report.title}</div>
                      <span className="text-[9px] text-slate-500">
                        {new Date(report.createdAt).toLocaleDateString()} • Saved Allocation
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {analytics.expiredReportItems.length === 0 && analytics.savedReportItems.length === 0 && (
                <p className="text-center py-12 text-slate-500 text-xs">No reports generated yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Selected Report Details Viewer (2 Cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between min-h-[400px]">
          {selectedReport ? (
            <div className="space-y-4">
              <div className="border-b border-slate-900 pb-3 flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-slate-200">{selectedReport.title}</h3>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Report Type: {selectedReport.type} Stock Audit • Created:{" "}
                    {new Date(selectedReport.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {selectedReport.type === "Expired" ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                      <p className="text-[9px] text-rose-400 uppercase font-bold">Total Lost Value</p>
                      <p className="text-xl font-extrabold text-slate-200">
                        ₹{selectedReport.data.totalValueLost.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                      <p className="text-[9px] text-slate-400 uppercase font-bold">Expired Quantity</p>
                      <p className="text-xl font-extrabold text-slate-200">
                        {selectedReport.data.totalQuantity} units
                      </p>
                    </div>
                  </div>

                  <h4 className="text-[10px] font-bold text-slate-400 uppercase">Expired Items Breakdown:</h4>
                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {selectedReport.data.details.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs p-2 bg-slate-905 border border-slate-900 rounded-lg">
                        <span className="font-semibold text-slate-300">{item.name}</span>
                        <span className="text-slate-400">
                          {item.quantity} units (Valued: ₹{item.value})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                    <p className="text-[9px] text-emerald-400 uppercase font-bold">Total Saved Value</p>
                    <p className="text-xl font-extrabold text-slate-200">
                      ₹{selectedReport.data.valueSaved.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="text-slate-400">
                      Medicine: <span className="font-semibold text-slate-200">{selectedReport.data.medicineName}</span>
                    </p>
                    <p className="text-slate-400">
                      Quantity reallocated: <span className="font-semibold text-slate-200">{selectedReport.data.quantity} units</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
              <FileText className="h-8 w-8 text-slate-650" />
              <p>Select a report from the list to view its audit details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

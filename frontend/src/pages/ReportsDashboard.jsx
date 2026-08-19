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

  const exportPDF = () => {
    if (!selectedReport) return;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>${selectedReport.title}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; background-color: #ffffff; }
            h1 { color: #0f766e; border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 8px; font-size: 24px; }
            .meta { margin-bottom: 30px; font-size: 13px; color: #64748b; line-height: 1.5; }
            h3 { color: #334155; margin-top: 25px; margin-bottom: 10px; font-size: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; font-size: 13px; }
            th { background-color: #f1f5f9; color: #334155; font-weight: 700; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .total-row { font-weight: 700; background-color: #f1f5f9 !important; }
            .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #94a3b8; border-t: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <h1>${selectedReport.title}</h1>
          <div class="meta">
            <p><strong>Platform:</strong> MediShare intelligent Redistribution Network</p>
            <p><strong>Report Type:</strong> ${selectedReport.type} Stock Audit</p>
            <p><strong>Date Generated:</strong> ${new Date(selectedReport.createdAt).toLocaleString()}</p>
          </div>
          ${selectedReport.type === 'Expired' ? `
            <h3>Audit Statistics Summary</h3>
            <p><strong>Total Expired Quantity:</strong> ${selectedReport.data.totalQuantity} units</p>
            <p><strong>Total Lost Valuation:</strong> ₹${selectedReport.data.totalValueLost.toLocaleString()}</p>
            <h3>Expired Batches Breakdown</h3>
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Quantity (Units)</th>
                  <th>Valuation (INR)</th>
                </tr>
              </thead>
              <tbody>
                ${selectedReport.data.details.map(d => `
                  <tr>
                    <td>${d.name}</td>
                    <td>${d.quantity}</td>
                    <td>₹${d.value.toLocaleString()}</td>
                  </tr>
                `).join('')}
                <tr class="total-row">
                  <td>TOTAL LOST</td>
                  <td>${selectedReport.data.totalQuantity} units</td>
                  <td>₹${selectedReport.data.totalValueLost.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          ` : `
            <h3>Reallocation Allocation Event</h3>
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Redistributed Quantity (Units)</th>
                  <th>Redirection Value Saved (INR)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${selectedReport.data.medicineName}</td>
                  <td>${selectedReport.data.quantity}</td>
                  <td>₹${selectedReport.data.valueSaved.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          `}
          <div class="footer">
            MediShare platform certified compliance document. Generated automatically.
          </div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const exportExcel = () => {
    if (!selectedReport) return;
    let csvContent = "\uFEFF"; // Byte Order Mark for Excel UTF-8 compliance
    
    if (selectedReport.type === "Expired") {
      csvContent += "Medicine Name,Quantity (Units),Value (INR)\r\n";
      selectedReport.data.details.forEach(item => {
        csvContent += `"${item.name}",${item.quantity},${item.value}\r\n`;
      });
      csvContent += `TOTALS,${selectedReport.data.totalQuantity},${selectedReport.data.totalValueLost}\r\n`;
    } else {
      csvContent += "Medicine Name,Quantity (Units),Value Saved (INR)\r\n";
      csvContent += `"${selectedReport.data.medicineName}",${selectedReport.data.quantity},${selectedReport.data.valueSaved}\r\n`;
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const encodedUri = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedReport.title.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={exportExcel}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 text-[10px] font-bold rounded-lg hover:bg-slate-900 transition text-emerald-400 cursor-pointer"
                    title="Export as CSV/Excel"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
                  </button>
                  <button
                    onClick={exportPDF}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 text-[10px] font-bold rounded-lg hover:bg-slate-900 transition text-teal-400 cursor-pointer"
                    title="Export as PDF Document"
                  >
                    <FileText className="h-3.5 w-3.5" /> PDF
                  </button>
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
                      <div key={idx} className="flex justify-between items-center text-xs p-2 bg-slate-900 border border-slate-950 rounded-lg">
                        <span className="font-semibold text-slate-300">{item.name}</span>
                        <span className="text-slate-450">
                          {item.quantity} units (Valued: ₹{item.value.toLocaleString()})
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

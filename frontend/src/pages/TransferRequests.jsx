import React, { useState, useEffect } from "react";
import API from "../services/api";
import { ArrowLeftRight, Check, X, RefreshCw, Undo2, Clock, AlertCircle } from "lucide-react";

export default function TransferRequests() {
  const [data, setData] = useState({ incomingQueue: [], outgoing: [] });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [undoing, setUndoing] = useState(false);
  const [message, setMessage] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await API.get("/transfers/requests");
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
    fetchData();
  }, []);

  const handleProcess = async (id, status) => {
    setProcessingId(id);
    setMessage("");
    try {
      const res = await API.put(`/transfers/requests/${id}`, { status });
      if (res.data.success) {
        setMessage(`Request successfully ${status.toLowerCase()}!`);
        fetchData();
      }
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.message || "Failed to process request"}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleUndo = async () => {
    setUndoing(true);
    setMessage("");
    try {
      const res = await API.post("/transfers/undo");
      if (res.data.success) {
        setMessage("Last transfer request successfully cancelled!");
        fetchData();
      }
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.message || "Failed to undo action"}`);
    } finally {
      setUndoing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top panel with Undo control */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-sm text-slate-200">Transfer Request & Transaction History</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Accept or reject incoming requests. Undo last pending request using **LIFO Stack** operations.
          </p>
        </div>
        <button
          onClick={handleUndo}
          disabled={undoing}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 text-rose-400 text-xs rounded-xl font-bold hover:bg-slate-800 transition active:scale-[0.98]"
        >
          {undoing ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Undo2 className="h-4 w-4" />
          )}
          Undo Last Action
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Incoming Requests Queue (FIFO) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-900 pb-3 mb-6">
              <ArrowLeftRight className="h-4 w-4 text-emerald-400" />
              <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400">
                Incoming Requests (FIFO Queue)
              </h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-6 w-6 text-emerald-400 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                {data.incomingQueue.map((req, index) => (
                  <div
                    key={req._id}
                    className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-xs font-bold text-slate-200">
                          From: {req.fromStoreId?.name} ({req.fromStoreId?.role})
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Request ID: {req.requestId} • Date: {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
                        Pending
                      </span>
                    </div>

                    <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-lg border border-slate-900 text-xs">
                      <div>
                        <span className="text-slate-400">Requested: </span>
                        <span className="font-semibold text-slate-250">{req.medicineId?.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Qty: </span>
                        <span className="font-extrabold text-emerald-400">{req.quantity}</span>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-1">
                      <button
                        onClick={() => handleProcess(req._id, "Rejected")}
                        disabled={processingId !== null}
                        className="flex items-center gap-1 px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold rounded-lg border border-rose-500/20 transition"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                      <button
                        onClick={() => handleProcess(req._id, "Accepted")}
                        disabled={processingId !== null}
                        className="flex items-center gap-1 px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-lg border border-emerald-500/20 transition"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                    </div>
                  </div>
                ))}

                {data.incomingQueue.length === 0 && (
                  <div className="text-center py-16 text-slate-500 text-xs flex flex-col items-center gap-2">
                    <Clock className="h-6 w-6 text-slate-650" />
                    <p>No incoming transfer requests in the queue.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Outgoing Requests History */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-900 pb-3 mb-6">
              <Clock className="h-4 w-4 text-emerald-400" />
              <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400">
                Outgoing Transfer Log
              </h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-6 w-6 text-emerald-400 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                {data.outgoing.map((req) => (
                  <div
                    key={req._id}
                    className="p-4 bg-slate-900/10 border border-slate-900 rounded-xl space-y-2"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="text-slate-400">To: </span>
                        <span className="font-bold text-slate-200">{req.toStoreId?.name}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          req.status === "Accepted"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : req.status === "Rejected"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">
                        {req.medicineId?.name} ({req.quantity} units)
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}

                {data.outgoing.length === 0 && (
                  <div className="text-center py-16 text-slate-500 text-xs flex flex-col items-center gap-2">
                    <AlertCircle className="h-6 w-6 text-slate-650" />
                    <p>No outgoing requests recorded.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

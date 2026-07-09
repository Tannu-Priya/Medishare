import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import API from "../services/api";
import {
  Search,
  Plus,
  ArrowUpDown,
  Edit,
  Trash2,
  RefreshCw,
  X,
  Binary,
  CheckCircle,
} from "lucide-react";

export default function Inventory() {
  const location = useLocation();
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Forms
  const [form, setForm] = useState({
    name: "",
    batchId: "",
    expiryDate: "",
    quantity: "",
    price: "",
  });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  // Binary Search Demo State
  const [searchQty, setSearchQty] = useState("");
  const [binaryResults, setBinaryResults] = useState(null);
  const [binarySearching, setBinarySearching] = useState(false);

  useEffect(() => {
    // Open add modal if redirected from dashboard quick actions
    if (location.state?.openAddModal) {
      setShowAddModal(true);
    }
  }, [location]);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const res = await API.get("/medicines", {
        params: { sortBy, search },
      });
      if (res.data.success) {
        setMedicines(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [sortBy, search]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await API.post("/medicines", form);
      if (res.data.success) {
        setShowAddModal(false);
        setForm({ name: "", batchId: "", expiryDate: "", quantity: "", price: "" });
        fetchMedicines();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Error adding medicine");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await API.put(`/medicines/${editId}`, form);
      if (res.data.success) {
        setShowEditModal(false);
        setEditId(null);
        setForm({ name: "", batchId: "", expiryDate: "", quantity: "", price: "" });
        fetchMedicines();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Error updating medicine");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      try {
        const res = await API.delete(`/medicines/${id}`);
        if (res.data.success) {
          fetchMedicines();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const startEdit = (med) => {
    setForm({
      name: med.name,
      batchId: med.batchId,
      expiryDate: new Date(med.expiryDate).toISOString().split("T")[0],
      quantity: med.quantity,
      price: med.price,
    });
    setEditId(med._id);
    setShowEditModal(true);
  };

  const handleBinarySearch = async (e) => {
    e.preventDefault();
    if (!searchQty) return;
    setBinarySearching(true);
    setBinaryResults(null);
    try {
      const res = await API.get("/medicines/search-qty", {
        params: { quantity: searchQty },
      });
      if (res.data.success) {
        setBinaryResults(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBinarySearching(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top filters and actions */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-1 gap-4 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name or batch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Sort selection */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl py-2 pl-4 pr-8 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer"
            >
              <option value="name">Sort by Name</option>
              <option value="expiryDate">Sort by Expiry Date</option>
              <option value="quantity">Sort by Quantity</option>
              <option value="price">Sort by Price</option>
            </select>
            <ArrowUpDown className="absolute right-3 top-2.5 h-4 w-4 text-slate-500 pointer-events-none" />
          </div>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/10 transition w-full md:w-auto justify-center"
        >
          <Plus className="h-4 w-4" />
          Add New Batch
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Medicine Inventory list */}
        <div className="xl:col-span-3 glass-panel rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-400 font-bold">
                    <th className="p-4">Medicine Name</th>
                    <th className="p-4">Batch ID</th>
                    <th className="p-4">Expiry Date</th>
                    <th className="p-4 text-right">Quantity</th>
                    <th className="p-4 text-right">Price</th>
                    <th className="p-4 text-right">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {medicines.map((med) => {
                    const days = Math.ceil((new Date(med.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={med._id} className="hover:bg-slate-900/10 transition-colors">
                        <td className="p-4 font-semibold text-slate-200">{med.name}</td>
                        <td className="p-4 text-slate-400 font-mono">{med.batchId}</td>
                        <td className="p-4 text-slate-400">
                          {new Date(med.expiryDate).toLocaleDateString("en-GB")}
                        </td>
                        <td className="p-4 text-right text-slate-200">{med.quantity}</td>
                        <td className="p-4 text-right text-slate-200">₹{med.price.toFixed(2)}</td>
                        <td className="p-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              med.status === "Expired"
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : med.status === "Transferred"
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                : days <= 30
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            }`}
                          >
                            {med.status === "Available"
                              ? days <= 30
                                ? `Expiring (${days}d)`
                                : "Available"
                              : med.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2.5 justify-center">
                            <button
                              onClick={() => startEdit(med)}
                              className="p-1 hover:text-emerald-400 text-slate-400 transition"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(med._id)}
                              className="p-1 hover:text-rose-400 text-slate-400 transition"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {medicines.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-12 text-center text-slate-500">
                        No medicines in stock. Add your first item.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Sidebar for Binary Search demo */}
        <div className="glass-panel p-5 rounded-2xl h-fit space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
            <Binary className="h-4 w-4 text-emerald-400" />
            <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">
              Binary Search Demo
            </h3>
          </div>
          <p className="text-[10px] text-slate-500">
            Showcasing fast search by exact stock quantity using custom **MergeSort** followed by **Binary Search** algorithms on the backend.
          </p>

          <form onSubmit={handleBinarySearch} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                Quantity to Search
              </label>
              <input
                type="number"
                required
                value={searchQty}
                onChange={(e) => setSearchQty(e.target.value)}
                placeholder="e.g. 50"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <button
              type="submit"
              disabled={binarySearching}
              className="w-full py-1.5 bg-slate-900 border border-slate-800 text-emerald-400 text-xs rounded-xl font-semibold hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
            >
              {binarySearching ? (
                <RefreshCw className="h-3 w-3 animate-spin" />
              ) : (
                "Run Binary Search"
              )}
            </button>
          </form>

          {binaryResults !== null && (
            <div className="space-y-2.5 mt-2 bg-slate-950/40 p-3 rounded-xl border border-slate-900">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase">Search Results:</h4>
              {binaryResults.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {binaryResults.map((item, idx) => (
                    <div key={idx} className="text-xs border-b border-slate-900 pb-1.5 last:border-b-0 last:pb-0">
                      <div className="font-medium text-emerald-400">{item.name}</div>
                      <div className="text-[10px] text-slate-500 flex justify-between mt-0.5">
                        <span>Batch: {item.batchId}</span>
                        <span>Stock: {item.quantity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-slate-500">No exact matches found.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modals */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl shadow-2xl relative">
            <button
              onClick={() => {
                setShowAddModal(false);
                setShowEditModal(false);
                setForm({ name: "", batchId: "", expiryDate: "", quantity: "", price: "" });
              }}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-200 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-5">
              {showAddModal ? "Add New Batch" : "Edit Batch Details"}
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-rose-950/30 border border-rose-900/40 text-rose-300 rounded-xl text-xs">
                {error}
              </div>
            )}

            <form onSubmit={showAddModal ? handleAddSubmit : handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Medicine Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 650mg"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Batch ID (Unique)
                </label>
                <input
                  type="text"
                  required
                  disabled={showEditModal}
                  placeholder="e.g. PCM9101"
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  required
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Quantity (Units)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 100"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Price per Unit (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g. 10.00"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/10 transition"
              >
                {showAddModal ? "Add Medicine" : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

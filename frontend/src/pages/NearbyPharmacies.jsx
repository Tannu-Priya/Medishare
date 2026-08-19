import React, { useState, useEffect, useContext } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { Search, MapPin, Share2, Send, Info, RefreshCw, Layers } from "lucide-react";
import LiveMap from "../components/LiveMap";

export default function NearbyPharmacies() {
  const { user } = useContext(AuthContext);
  const [network, setNetwork] = useState({ nodes: [], edges: [], nearestSource: null });
  const [searchMed, setSearchMed] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingRequest, setSendingRequest] = useState({});
  const [requestQtys, setRequestQtys] = useState({});
  const [message, setMessage] = useState("");

  const fetchNetwork = async () => {
    setLoading(true);
    try {
      const res = await API.get("/transfers/nearby", {
        params: { medicineSearch: searchMed },
      });
      if (res.data.success) {
        setNetwork(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNetwork();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchNetwork();
  };

  const handleSendRequest = async (targetStoreId, medicineId, quantity) => {
    setSendingRequest((prev) => ({ ...prev, [medicineId]: true }));
    setMessage("");
    try {
      const res = await API.post("/transfers/requests", {
        toStoreId: targetStoreId,
        medicineId,
        quantity: parseInt(quantity) || 10,
      });
      if (res.data.success) {
        setMessage(`Successfully sent transfer request for medicine!`);
        fetchNetwork();
      }
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.message || "Failed to send request"}`);
    } finally {
      setSendingRequest((prev) => ({ ...prev, [medicineId]: false }));
    }
  };

  if (!user) return null;

  // Let's compute 2D positions for the nodes to render them in a nice circular or web layout
  const nodesWithPositions = network.nodes.map((node, index) => {
    // Determine position based on coordinates offset
    const latDiff = node.location.latitude - user.location.latitude;
    const lngDiff = node.location.longitude - user.location.longitude;
    
    // Scale for rendering (center of SVG is 200, 200)
    const x = 200 + lngDiff * 4000;
    const y = 200 - latDiff * 4000; // Invert y since latitude is positive upwards

    return {
      ...node,
      x: isNaN(x) ? 100 + index * 80 : Math.max(50, Math.min(350, x)),
      y: isNaN(y) ? 100 + index * 60 : Math.max(50, Math.min(350, y)),
      isSelf: node.id === user._id,
      isNearestSource: network.nearestSource?.storeId === node.id,
    };
  });

  return (
    <div className="space-y-6">
      {/* Live Map Preview */}
      <div className="glass-panel p-4 rounded-2xl">
        <h3 className="font-bold text-sm text-slate-200 mb-2">Live Map</h3>
        <LiveMap />
      </div>
      {/* Search Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div>
          <h3 className="font-bold text-sm text-slate-200">Search Pharmacy Logistics Network</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Locate stores within 10 km. Search a medicine to find the nearest source using **BFS** routing.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 w-full md:w-auto max-w-md flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Enter medicine name (e.g. Paracetamol)..."
              value={searchMed}
              onChange={(e) => setSearchMed(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/10 transition"
          >
            Locate Source
          </button>
        </form>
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
        {/* Network Map Graph Visualization */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl flex flex-col justify-between h-[450px]">
          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">
              Interactive Logistics Graph
            </h3>
            <p className="text-[9px] text-slate-500 mt-0.5">
              Edges show road distance (km). Green nodes highlight stores that can supply searched stock.
            </p>
          </div>

          <div className="flex-1 w-full bg-slate-950/30 border border-slate-900 rounded-xl mt-4 relative overflow-hidden flex items-center justify-center">
            {loading ? (
              <RefreshCw className="h-6 w-6 text-emerald-400 animate-spin" />
            ) : (
              <svg viewBox="0 0 400 400" className="w-full h-full max-h-[380px]">
                {/* Render edges/connections */}
                {network.edges.map((edge, idx) => {
                  const fromNode = nodesWithPositions.find((n) => n.id === edge.from);
                  const toNode = nodesWithPositions.find((n) => n.id === edge.to);

                  if (!fromNode || !toNode) return null;

                  // Highlight path if it is part of BFS shortest path
                  const isHighlightedPath =
                    network.nearestSource?.path?.includes(edge.from) &&
                    network.nearestSource?.path?.includes(edge.to);

                  return (
                    <g key={idx}>
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={isHighlightedPath ? "#10b981" : "#1e293b"}
                        strokeWidth={isHighlightedPath ? 2 : 1}
                        strokeDasharray={isHighlightedPath ? "3 3" : ""}
                        className={isHighlightedPath ? "animate-pulse" : ""}
                      />
                      {/* Distance label */}
                      <text
                        x={(fromNode.x + toNode.x) / 2}
                        y={(fromNode.y + toNode.y) / 2 - 4}
                        fill="#64748b"
                        fontSize="7px"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {edge.weight} km
                      </text>
                    </g>
                  );
                })}

                {/* Render nodes */}
                {nodesWithPositions.map((node) => (
                  <g key={node.id} className="cursor-pointer">
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.isSelf ? 9 : 8}
                      fill={
                        node.isSelf
                          ? "#3b82f6"
                          : node.isNearestSource
                          ? "#10b981"
                          : "#1e293b"
                      }
                      stroke={
                        node.isSelf
                          ? "rgba(59, 130, 246, 0.4)"
                          : node.isNearestSource
                          ? "rgba(16, 185, 129, 0.4)"
                          : "#475569"
                      }
                      strokeWidth={3}
                    />
                    {/* Facility name label */}
                    <text
                      x={node.x}
                      y={node.y - 12}
                      fill={
                        node.isSelf
                          ? "#60a5fa"
                          : node.isNearestSource
                          ? "#34d399"
                          : "#cbd5e1"
                      }
                      fontSize="7px"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {node.name} {node.isSelf && "(You)"}
                    </text>
                  </g>
                ))}
              </svg>
            )}

            {/* Legend overlay */}
            <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur border border-slate-800 p-2 rounded-lg text-[9px] space-y-1">
              <div className="flex items-center gap-1.5 text-blue-400">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span> Your Facility
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span> Nearest Supply Source (BFS)
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="h-2 w-2 rounded-full bg-slate-650"></span> Connected Facility (&lt;10km)
              </div>
            </div>
          </div>
        </div>

        {/* BFS Search results details / Request Panel */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between min-h-[450px]">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
              <MapPin className="h-4 w-4 text-emerald-400" />
              <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">
                Nearest Source Details
              </h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <RefreshCw className="h-5 w-5 text-emerald-400 animate-spin" />
              </div>
            ) : network.nearestSource ? (
              <div className="space-y-4 mt-4">
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-xs font-bold text-slate-200">
                    {network.nearestSource.details.name}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-medium">
                    {network.nearestSource.details.role}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Address: {network.nearestSource.details.address}
                  </p>
                  <p className="text-[10px] text-emerald-400 font-semibold mt-1">
                    Path Found: {network.nearestSource.path.map((nid) => {
                      const n = network.nodes.find((nod) => nod.id === nid);
                      return n ? n.name : nid;
                    }).join(" ➜ ")}
                  </p>
                </div>

                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-450 mt-2">
                  Matching Medicines Available:
                </h4>

                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {network.nearestSource.medicines?.map((med) => (
                    <div
                      key={med._id}
                      className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex justify-between">
                        <div>
                          <div className="text-xs font-semibold text-slate-200">{med.name}</div>
                          <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                            Batch: {med.batchId} • Exp: {new Date(med.expiryDate).toLocaleDateString("en-GB")}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-emerald-400">{med.quantity} in stock</div>
                          <div className="text-[9px] text-slate-500">₹{med.price.toFixed(2)}/unit</div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="number"
                          min="1"
                          max={med.quantity}
                          placeholder="Qty"
                          value={requestQtys[med._id] || ""}
                          onChange={(e) =>
                            setRequestQtys((prev) => ({
                              ...prev,
                              [med._id]: e.target.value,
                            }))
                          }
                          className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-200 w-16 text-center focus:outline-none"
                        />
                        <button
                          onClick={() =>
                            handleSendRequest(
                              network.nearestSource.storeId,
                              med._id,
                              requestQtys[med._id]
                            )
                          }
                          disabled={sendingRequest[med._id]}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-lg hover:shadow transition"
                        >
                          <Send className="h-3 w-3" />
                          Send Request
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-500 text-xs flex flex-col items-center gap-2">
                <Info className="h-6 w-6 text-slate-650" />
                {searchMed ? (
                  <p>No nearby stores have "{searchMed}" available.</p>
                ) : (
                  <p>Enter a medicine name above to search availability.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

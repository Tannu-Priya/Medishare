import React from "react";
import Canvas3D from "../components/Canvas3D";
import { Pill, GitBranch, Layers, ShieldAlert, Cpu } from "lucide-react";

export default function About() {
  const dsaItems = [
    {
      name: "HashMap",
      desc: "Performs fast O(1) medicine batch lookup by indexing batch IDs directly to medicine records.",
      complexity: "Time: O(1) | Space: O(N)",
    },
    {
      name: "Priority Queue (Min Heap)",
      desc: "Organizes medicines by nearest expiry date so critical stock alerts bubbles up to the top automatically.",
      complexity: "Time: O(log N) insert/extract | Space: O(N)",
    },
    {
      name: "Graph Network",
      desc: "Represents pharmacies and hospitals as vertices connected by edges if within a 10 km geographic radius.",
      complexity: "Adjacency List | Space: O(V + E)",
    },
    {
      name: "Breadth-First Search (BFS)",
      desc: "Traverses the localized pharmacy network graph starting from the user's location to route requested medicines from the closest matching node.",
      complexity: "Time: O(V + E) | Space: O(V)",
    },
    {
      name: "Queue",
      desc: "Maintains incoming medicine transfer requests in strict FIFO (First-In, First-Out) chronological order.",
      complexity: "Time: O(1) enqueue/dequeue",
    },
    {
      name: "Stack",
      desc: "Tracks local user activity logs in LIFO (Last-In, First-Out) order to support immediate Undo/Cancellation of actions.",
      complexity: "Time: O(1) push/pop",
    },
    {
      name: "HashSet",
      desc: "Stores unique hash combinations (FromStore-ToStore-MedID) to detect and block duplicate pending transfer requests.",
      complexity: "Time: O(1) operations",
    },
    {
      name: "Merge Sort",
      desc: "Performs stable sorting on medicine datasets when querying by price, quantity, or expiration dates.",
      complexity: "Time: O(N log N) | Space: O(N)",
    },
    {
      name: "Binary Search",
      desc: "Utilized on sorted inventories to quickly index items matching target thresholds, for inventory audit reporting.",
      complexity: "Time: O(log N)",
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <Cpu className="h-3.5 w-3.5" /> Architecture Overview
          </span>
          <h2 className="text-3xl font-extrabold text-slate-100">
            Intelligent Medicine Redistribution & Expiry Management System
          </h2>
          <p className="text-slate-400 text-xs md:text-sm leading-relaxed max-w-2xl">
            MediShare was designed as a CSE 4th-year major project to solve the medical waste 
            crisis. Every year, millions of life-saving medicines expire on shelves while patients 
            go without. MediShare creates a decentralized logistics pool where pharmacies, 
            NGOs, and hospitals share expiring surpluses.
          </p>
        </div>
        <div className="lg:col-span-4 h-48 flex justify-center items-center">
          <Canvas3D type="cross" className="w-full h-full max-w-[200px]" />
        </div>
      </div>

      {/* DSA details grid */}
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Custom Data Structures & Algorithms (DSA) Engine
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">
            All algorithms are implemented from scratch inside the dedicated backend/algorithms directory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dsaItems.map((dsa) => (
            <div key={dsa.name} className="glass-panel p-5 rounded-2xl border border-slate-900 flex flex-col justify-between space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-200">{dsa.name}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1.5">{dsa.desc}</p>
              </div>
              <span className="text-[9px] font-mono text-emerald-400 bg-slate-900 px-2 py-1 rounded-md border border-slate-800 w-fit">
                {dsa.complexity}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Developers division of work */}
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Development Team & Git Workflows
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">
            Decentralized development map utilized during independent feature branch development.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Member 1 */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-900 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-emerald-400 text-sm">
                01
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Developer 1: Inventory & Expiry Core</h4>
                <span className="text-[9px] text-slate-500 font-mono">git branch: member1</span>
              </div>
            </div>
            <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc pl-4">
              <li>MERN Scaffolding & Secure JWT Authentication (bcrypt)</li>
              <li>Inventory Management and Medicine CRUD endpoints</li>
              <li>Expiry Analysis Dashboard (Safe, Warning, Critical, Expired)</li>
              <li>Custom HashMap for O(1) Medicine Lookup</li>
              <li>Custom Min Heap (Priority Queue) Expiry sorting</li>
              <li>Merge Sort & Binary Search implementations</li>
            </ul>
          </div>

          {/* Member 2 */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-900 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center font-bold text-teal-400 text-sm">
                02
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Developer 2: Networks & Redistribution</h4>
                <span className="text-[9px] text-slate-500 font-mono">git branch: member2</span>
              </div>
            </div>
            <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc pl-4">
              <li>Medicine Redistribution Logistics & Transfer Request systems</li>
              <li>Nearby Pharmacy Finder & Connected Network Graph</li>
              <li>Breadth-First Search (BFS) closest routing locator</li>
              <li>FIFO Queue (for transfers) & LIFO Stack (for Undo operations)</li>
              <li>HashSet duplicate request prevention filters</li>
              <li>Audit Reports Hub (PDF & Excel Exports) & Notification Feed</li>
              <li>Admin Console Panel</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

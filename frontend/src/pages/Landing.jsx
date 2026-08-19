import React from "react";
import { Link } from "react-router-dom";
import Canvas3D from "../components/Canvas3D";
import {
  Pill,
  GitBranch,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Map,
  Layers,
  HeartHandshake,
  Users,
  Hospital
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, Tooltip, XAxis, YAxis } from "recharts";

export default function Landing() {
  const stats = [
    { value: "₹65,240", label: "Medicine Value Saved", icon: TrendingUp },
    { value: "480+", label: "Pills Redistributed", icon: Pill },
    { value: "5 Nodes", label: "Active Pharmacies & NGOs", icon: GitBranch },
    { value: "0% Waste", label: "Target Medicine Loss", icon: ShieldAlert },
  ];

  const features = [
    {
      title: "Intelligent Expiry Routing",
      desc: "Uses custom Priority Queues (Min-Heaps) to sort medicines by earliest expiry date, ensuring warning alerts trigger dynamically.",
      icon: ShieldAlert,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20"
    },
    {
      title: "Smart Pharmacy Graphs",
      desc: "Connected pharmacy nodes mapped as a custom Graph. Breadth First Search (BFS) routes requested medicines from closest facilities.",
      icon: Map,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    },
    {
      title: "DSA-Driven Search & Inventory",
      desc: "Fast O(1) searches using Custom HashMaps, autocomplete matching via Tries, and sorting via Merge/Quick Sort algorithms.",
      icon: Layers,
      color: "text-teal-400 bg-teal-500/10 border-teal-500/20"
    }
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans overflow-x-hidden">
      {/* Background Radial Gradients */}
      <div className="absolute top-20 left-0 w-full h-[600px] bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-sky-100/70 via-white to-transparent pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-emerald-100/50 via-white to-transparent pointer-events-none -z-10" />

      {/* Header */}
      <header className="w-full bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-100 p-2">
              <Pill className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg text-emerald-600">Medi-Share</h1>
              <span className="text-[11px] text-slate-500 uppercase tracking-wider">Intelligent Pharmacy Network</span>
            </div>
          </div>
        </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link to="/about" className="hover:text-emerald-600 transition">Programs</Link>
            <Link to="/about" className="hover:text-emerald-600 transition">About</Link>
            <Link to="/contact" className="hover:text-emerald-600 transition">Contact</Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/login" className="px-4 py-2 border border-slate-200 rounded-md text-sm font-semibold hover:bg-slate-50 transition">
              Member Login
            </Link>
            <Link to="/register" className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm font-bold hover:bg-blue-600 transition">
              Join Now
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-16">
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-950/30 border border-emerald-500/20 rounded-full text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
            <HeartHandshake className="h-3 w-3" /> 
          </div>
          <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight text-sky-800">
            Your Faith,
            <br /> Your Health,
            <br /> Your Savings
          </h2>
          <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
            A MERN-stack decentralized ecosystem matching critical medicine expiration batches 
            across a localized network of pharmacies, hospitals, and NGOs. Driven by custom 
            Data Structures & Algorithms for optimal routing and storage.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link to="/login" className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition w-full sm:w-auto justify-center text-lg">
              See My Savings
            </Link>
            <Link to="/about" className="px-6 py-3 border border-slate-200 rounded-full hover:bg-slate-50 font-semibold text-slate-600 transition w-full sm:w-auto text-center">
              See How It Works
            </Link>
          </div>
        </div>

        {/* Hero Image */}
        <div className="lg:col-span-5 flex justify-center items-center h-[420px] md:h-[520px] relative">
          <div className="w-full max-w-lg rounded-xl overflow-hidden shadow-lg">
            <img src="src/assets/hero.png" alt="hero" className="w-full h-full object-cover" /> 
          </div>
        </div>
      </main>

      {/* Blue Stats Board */}
      <section className="bg-blue-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="text-left">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-blue-700/50">
                    <Icon className="h-5 w-5 text-white/90" />
                  </div>
                  <div>
                    <p className="text-sm opacity-90">{stat.label}</p>
                    <p className="text-2xl font-extrabold mt-1">{stat.value}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900">Key Features</h3>
          <p className="text-sm text-slate-600">Core platform capabilities built for fast, reliable medicine redistribution and real-time coordination.</p>
        </div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                    <Icon className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h4 className="text-md font-bold text-slate-900">{f.title}</h4>
                </div>
                <p className="text-xs leading-5 text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-rose-500/8 border border-rose-500/10">
                <Hospital className="h-6 w-6 text-rose-400" />
              </div>
              <div>
                <h4 className="font-bold">Hospitals — Needs Medical Resources</h4>
                <p className="text-xs text-slate-600">Create requests, set priority (Emergency), view nearby supplies and track fulfilment in real-time.</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to="/register" className="px-3 py-2 text-xs rounded-lg border border-slate-800">Register Hospital</Link>
              <Link to="/dashboard" className="px-3 py-2 text-xs rounded-lg bg-rose-500/10 text-rose-300">Hospital Demo</Link>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-emerald-500/8 border border-emerald-500/10">
                <Users className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-bold">NGOs — Provide & Distribute</h4>
                <p className="text-xs text-slate-600">Contribute resources, manage distributions and help fulfil hospital emergency needs across your area.</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to="/register" className="px-3 py-2 text-xs rounded-lg border border-slate-800">Register NGO</Link>
              <Link to="/analytics" className="px-3 py-2 text-xs rounded-lg bg-emerald-500/10 text-emerald-300">NGO Demo</Link>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-teal-500/8 border border-teal-500/10">
                <TrendingUp className="h-6 w-6 text-teal-400" />
              </div>
              <div>
                <h4 className="font-bold">Pharmacies — Supply Available Medicines</h4>
                <p className="text-xs text-slate-600">Add and update stock, receive requests and collaborate with NGOs & hospitals for fast fulfilment.</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to="/register" className="px-3 py-2 text-xs rounded-lg border border-slate-800">Register Pharmacy</Link>
              <Link to="/inventory" className="px-3 py-2 text-xs rounded-lg bg-teal-500/10 text-teal-300">Pharmacy Demo</Link>
            </div>
          </div>
        </div>
      </section>

                  {/* Map Preview + CTA */}
                  <section className="max-w-7xl mx-auto px-6 py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                      <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-bold">Live Resource Map Preview</h4>
                          <Link to="/nearby" className="text-xs text-emerald-400 font-semibold">Open full map</Link>
                        </div>
                        <div className="h-64 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 text-sm">
                          Live map will display Hospitals, NGOs and Pharmacies with interactive markers.
                        </div>
                      </div>

                      <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                        <h5 className="font-bold">Emergency Quick Actions</h5>
                        <p className="text-xs text-slate-600">Hospitals can raise emergency requests that immediately notify nearby responders.</p>
                        <Link to="/login" className="mt-2 inline-block px-4 py-2 bg-rose-500/10 text-rose-300 rounded-lg text-xs font-bold">Raise Emergency</Link>
                      </div>
                    </div>
                  </section>

                  {/* Footer */}
                  <footer className="mt-auto border-t border-slate-200 py-8 text-center text-[11px] text-slate-600">
                    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
                      <p>© 2026 MediShare — Real-Time Medical Resource Sharing Network.</p>
                      <div className="flex gap-4">
                        <Link to="/about" className="hover:text-slate-300">About</Link>
                        <Link to="/contact" className="hover:text-slate-300">Contact</Link>
                        <a href="#" className="hover:text-slate-300">Privacy</a>
                      </div>
                    </div>
                  </footer>
                </div>
              );
            }

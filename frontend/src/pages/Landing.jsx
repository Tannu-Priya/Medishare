import React from "react";
import { Link } from "react-router-dom";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import {
  Pill,
  GitBranch,
  ShieldAlert,
  Map,
  Layers,
  HeartHandshake,
  Users,
  Hospital,
  TrendingUp,
  BriefcaseMedical,
  FileText,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";

// IMPORTANT: Vite image import
import heroImage from "../assets/hero.png";

export default function Landing() {
  const stats = [
    {
      value: "0",
      label: "Medicine Value Saved",
      icon: TrendingUp,
    },
    {
      value: "0+",
      label: "Pills Redistributed",
      icon: Pill,
    },
    {
      value: "Nodes",
      label: "Active Pharmacies & NGOs",
      icon: GitBranch,
    },
    {
      value: "0% Waste",
      label: "Target Medicine Loss",
      icon: ShieldAlert,
    },
  ];

  const features = [
    {
      title: "Intelligent Expiry Routing",
      desc: "Uses custom Priority Queues (Min-Heaps) to sort medicines by earliest expiry date, ensuring warning alerts trigger dynamically.",
      icon: ShieldAlert,
    },
    {
      title: "Smart Pharmacy Graphs",
      desc: "Connected pharmacy nodes mapped as a custom Graph. Breadth First Search (BFS) routes requested medicines from closest facilities.",
      icon: Map,
    },
    {
      title: "DSA-Driven Search & Inventory",
      desc: "Fast O(1) searches using Custom HashMaps, autocomplete matching via Tries, and sorting via Merge/Quick Sort algorithms.",
      icon: Layers,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans overflow-x-hidden">
      {/* Background Radial Gradients */}
      <div className="absolute top-20 left-0 w-full h-[600px] bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-sky-100/70 via-white to-transparent pointer-events-none -z-10" />

      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-emerald-100/50 via-white to-transparent pointer-events-none -z-10" />

      {/* Header */}
      <header className="w-full bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-100 p-2">
              <Pill className="h-6 w-6 text-emerald-500" />
            </div>

            <div>
              <h1 className="font-extrabold text-lg text-emerald-600">
                Medi-Share
              </h1>

              <span className="text-[11px] text-slate-500 uppercase tracking-wider">
                Intelligent Pharmacy Network
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link
              to="/about"
              className="hover:text-emerald-600 transition"
            >
              Programs
            </Link>

            <Link
              to="/about"
              className="hover:text-emerald-600 transition"
            >
              About
            </Link>

            <Link
              to="/contact"
              className="hover:text-emerald-600 transition"
            >
              Contact
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="px-4 py-2 border border-slate-200 rounded-md text-sm font-semibold hover:bg-slate-50 transition"
            >
              Member Login
            </Link>

            <Link
              to="/register"
              className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm font-bold hover:bg-blue-600 transition"
            >
              Join Now
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-16">
        {/* Hero Content */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-950/30 border border-emerald-500/20 rounded-full text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
            <HeartHandshake className="h-3 w-3" />
          </div>

          <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight text-sky-800">
            Your Faith,
            <br />
            Your Health,
            <br />
            Your Savings
          </h2>

          <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
            A MERN-stack decentralized ecosystem matching critical medicine
            expiration batches across a localized network of pharmacies,
            hospitals, and NGOs. Driven by custom Data Structures & Algorithms
            for optimal routing and storage.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link
              to="/login"
              className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition w-full sm:w-auto justify-center text-lg"
            >
              See My Savings
            </Link>

            <Link
              to="/about"
              className="px-6 py-3 border border-slate-200 rounded-full hover:bg-slate-50 font-semibold text-slate-600 transition w-full sm:w-auto text-center"
            >
              See How It Works
            </Link>
          </div>
        </div>

        {/* Hero Image */}
        <div className="lg:col-span-5 flex justify-center items-center h-[420px] md:h-[520px] relative">
          <div className="w-full max-w-lg h-full rounded-xl overflow-hidden shadow-lg bg-slate-100">
            <img
              src={heroImage}
              alt="Medi-Share medical resource sharing"
              className="w-full h-full object-cover"
              loading="eager"
            />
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
                    <p className="text-2xl font-extrabold mt-1">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Community Benefits */}
      <section className="relative overflow-hidden bg-blue-800 py-16 md:py-20">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),transparent_45%)]" />

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[
              {
                icon: BriefcaseMedical,
                title: "Nationwide Provider Access",
                desc: "M+ providers facilitate, and hospitals nationwide.",
              },
              {
                icon: FileText,
                title: "Flexible Annual Options",
                desc: "Annual options: $3k, $6k, $9k or $12k – choose what fits your budget.",
              },
              {
                icon: HeartHandshake,
                title: "Never Face Illness Alone",
                desc: "When health issues arise, our community is there to pray with you.",
              },
              {
                icon: PhoneCall,
                title: "24/7 Telehealth Access",
                desc: "Connect with caring doctors from the comfort of your home.",
              },
              {
                icon: HeartPulse,
                title: "Resources to Stay Healthy",
                desc: "Access to our extensive online portal with Health and Wellness resources.",
              },
              {
                icon: ShieldCheck,
                title: "Telebehavioral Health Access",
                desc: "Mental health support, there for you when you need it.",
              },
            ].map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={idx}
                className="rounded-[28px] bg-white/95 p-6 md:p-7 shadow-lg"
              >
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Icon className="h-7 w-7" />
                </div>

                <h4 className="text-[1.9rem] md:text-[2.1rem] lg:text-[2.45rem] font-bold leading-[1.08] tracking-[-0.04em] text-slate-900">
                  {title}
                </h4>

                <p className="mt-4 text-base md:text-lg leading-relaxed text-slate-700">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Type Cards + Map */}
      <section className="max-w-7xl mx-auto px-6 py-20 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-100">
                <Hospital className="h-6 w-6 text-rose-500" />
              </div>

              <div>
                <h4 className="font-bold">Hospitals — Needs Medical Resources</h4>

                <p className="text-xs text-slate-600">
                  Create requests, set priority (Emergency), view nearby
                  supplies and track fulfilment in real-time.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                <Users className="h-6 w-6 text-emerald-500" />
              </div>

              <div>
                <h4 className="font-bold">NGOs — Provide & Distribute</h4>

                <p className="text-xs text-slate-600">
                  Contribute resources, manage distributions and help fulfil
                  hospital emergency needs across your area.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-teal-50 border border-teal-100">
                <TrendingUp className="h-6 w-6 text-teal-500" />
              </div>

              <div>
                <h4 className="font-bold">
                  Pharmacies — Supply Available Medicines
                </h4>

                <p className="text-xs text-slate-600">
                  Add and update stock, receive requests and collaborate with
                  NGOs & hospitals for fast fulfilment.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.9fr_0.85fr] gap-6 items-start">
          <div className="relative h-[520px] overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <InteractiveMapCard />
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h5 className="text-[2.2rem] font-bold leading-tight text-slate-800">
              Emergency
            </h5>

            <p className="mt-5 text-[1.1rem] leading-relaxed text-slate-600">
              Hospitals can <br /> nearby response
            </p>

            <Link
              to="/login"
              className="mt-10 inline-flex w-full items-center justify-center rounded-2xl bg-rose-500 px-4 py-3 text-[1.7rem] font-semibold text-white shadow-sm hover:bg-rose-600"
            >
              Raise Emergency
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 py-8 text-center text-[11px] text-slate-600">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>
            © 2026 MediShare — Real-Time Medical Resource Sharing Network.
          </p>

          <div className="flex gap-4">
            <Link to="/about" className="hover:text-slate-300">
              About
            </Link>

            <Link to="/contact" className="hover:text-slate-300">
              Contact
            </Link>

            <a href="#" className="hover:text-slate-300">
              Privacy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function InteractiveMapCard() {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  return (
    <>
      {!isLoaded && !loadError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-sm text-slate-500">
          Loading map...
        </div>
      ) : loadError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 px-6 text-center text-sm text-red-500">
          Unable to load the map. Please check your Google Maps API key.
        </div>
      ) : (
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={{ lat: 22.3511, lng: 78.6677 }}
          zoom={5}
          options={{
            fullscreenControl: false,
            mapTypeControl: false,
            streetViewControl: false,
            zoomControl: true,
            gestureHandling: "greedy",
            disableDefaultUI: true,
            clickableIcons: false,
            minZoom: 3,
            maxZoom: 18,
          }}
        />
      )}
    </>
  );
}
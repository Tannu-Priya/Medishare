import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Pill, Mail, Lock, User, MapPin, AlertCircle, Loader } from "lucide-react";

export default function Register() {
  const { register, user } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Pharmacy");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const generateMockLocation = () => {
    // Generate random coordinates in a localized area (e.g. city bounds 12.9716, 77.5946)
    const baseLat = 12.9716;
    const baseLng = 77.5946;
    const randomOffsetLat = (Math.random() - 0.5) * 0.1;
    const randomOffsetLng = (Math.random() - 0.5) * 0.1;
    
    setLatitude((baseLat + randomOffsetLat).toFixed(4));
    setLongitude((baseLng + randomOffsetLng).toFixed(4));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!latitude || !longitude) {
      setError("Coordinates are required to map the logistics network.");
      setLoading(false);
      return;
    }

    const res = await register({
      name,
      email,
      password,
      role,
      address,
      latitude,
      longitude,
    });
    setLoading(false);

    if (res.success) {
      navigate("/dashboard");
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black p-4 py-8">
      <div className="w-full max-w-lg glass-panel p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-16 -left-16 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-teal-500/20 rounded-full blur-2xl pointer-events-none"></div>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 relative">
          <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 mb-3">
            <Pill className="h-8 w-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            Join MediShare
          </h1>
          <p className="text-xs text-slate-400 mt-1">Register your medical facility on the network</p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-rose-950/30 border border-rose-800/40 text-rose-300 rounded-xl text-xs flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Facility / Store Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="City Care Pharmacy"
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100 placeholder-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Facility Type (Role)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100"
              >
                <option value="Pharmacy">Medical Store / Pharmacy</option>
                <option value="Hospital">Hospital</option>
                <option value="NGO">NGO / Distribution Group</option>
                <option value="Wholesaler">Wholesaler / Supplier</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@facility.com"
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100 placeholder-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100 placeholder-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Street Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <MapPin className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Health Ave, Medical District"
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100 placeholder-slate-600"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Network Coordinates (Lat / Lng)
              </label>
              <button
                type="button"
                onClick={generateMockLocation}
                className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Auto-Generate Location
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                step="any"
                required
                placeholder="Latitude (e.g. 12.9716)"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100 placeholder-slate-600"
              />
              <input
                type="number"
                step="any"
                required
                placeholder="Longitude (e.g. 77.5946)"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-slate-100 placeholder-slate-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-emerald-500/10 active:scale-[0.98] flex items-center justify-center gap-2 mt-4 text-sm"
          >
            {loading ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Registering...
              </>
            ) : (
              "Register Account"
            )}
          </button>
        </form>

        <div className="text-center mt-6 relative text-xs text-slate-400">
          Already registered?{" "}
          <Link to="/login" className="text-emerald-400 hover:underline font-semibold">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
}

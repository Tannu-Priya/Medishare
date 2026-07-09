import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  LayoutDashboard,
  Boxes,
  AlertTriangle,
  FolderMinus,
  MapPin,
  RefreshCw,
  TrendingUp,
  BarChart3,
  User,
  LogOut,
  Pills,
} from "lucide-react";

export const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "My Inventory", path: "/inventory", icon: Boxes },
    { name: "Expiry Alerts", path: "/expiry", icon: AlertTriangle },
    { name: "Low Stock", path: "/lowstock", icon: FolderMinus },
    { name: "Nearby Pharmacies", path: "/nearby", icon: MapPin },
    { name: "Transfer Requests", path: "/transfers", icon: RefreshCw },
    { name: "Reports Dashboard", path: "/reports", icon: BarChart3 },
    { name: "Analytics Dashboard", path: "/analytics", icon: TrendingUp },
    { name: "Profile", path: "/profile", icon: User },
  ];

  if (!user) {
    return <div className="min-h-screen bg-slate-950 text-slate-100">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-slate-800 flex flex-col justify-between p-5">
        <div>
          {/* Logo / Title */}
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/40">
              <Pills className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                MediShare
              </h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                Smart Medicine Network
              </p>
            </div>
          </div>

          {/* Store Info widget */}
          <div className="mb-6 p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="h-10 w-10 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center font-bold text-emerald-400 uppercase">
              {user.name.slice(0, 2)}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold truncate">{user.name}</h4>
              <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                {user.role}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-300 border border-emerald-500/20 font-medium shadow-lg shadow-emerald-500/5"
                      : "text-slate-400 hover:bg-slate-900/40 hover:text-slate-200"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "text-emerald-400" : ""}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / Logout */}
        <div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 w-full text-left rounded-lg text-sm text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-all border border-transparent hover:border-rose-950/40"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
        {/* Header */}
        <header className="h-16 border-b border-slate-900/80 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold text-lg">
              {navItems.find((n) => n.path === location.pathname)?.name || "MediShare"}
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800">
            <span>Location: {user.location?.latitude.toFixed(4)}, {user.location?.longitude.toFixed(4)}</span>
          </div>
        </header>

        {/* Scrollable View Area */}
        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
    </div>
  );
};

import React, { useContext, useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import { io } from "socket.io-client";
import Toast from "../components/Toast";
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
  Pill,
  ShieldAlert,
  Settings,
  HelpCircle,
  Mail,
  Bell
} from "lucide-react";

export const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [toasts, setToasts] = useState([]);
  const socketRef = useRef(null);

  const addToast = (t) => {
    const id = Date.now() + Math.random().toString(36).slice(2, 6);
    setToasts((s) => [...s, { id, duration: 5000, ...t }]);
  };

  const removeToast = (id) => setToasts((s) => s.filter((t) => t.id !== id));

  const handleToastClick = async (toast) => {
    try {
      // If payload contains requestId, try to find matching notification
      const reqIdMatch = toast?.request?.requestId || (toast.message && (toast.message.match(/(REQ\d+)/i) || [])[0]);
      if (reqIdMatch) {
        // Try to mark matching notification read, then navigate to transfer detail
        try {
          const res = await API.get('/transfers/notifications');
          if (res.data.success) {
            const list = res.data.data || [];
            const found = list.find(n => n.message && n.message.includes(reqIdMatch));
            if (found) {
              await API.put(`/transfers/notifications/${found._id}/read`);
              setUnreadNotifications((c) => Math.max(0, c - 1));
            }
          }
        } catch (err) {
          // ignore
        }
        navigate(`/transfers/detail/${encodeURIComponent(reqIdMatch)}`);
        return;
      }

      // Fallback: open notifications center
      navigate('/notifications');
    } catch (err) {
      console.error('Toast click handling failed:', err);
      navigate('/notifications');
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    if (!user) return;
    const fetchNotificationCount = async () => {
      try {
        const res = await API.get("/transfers/notifications");
        if (res.data.success) {
          const count = res.data.data.filter(n => !n.isRead).length;
          setUnreadNotifications(count);
        }
      } catch (err) {
        console.error("Failed to load notifications for header widget:", err);
      }
    };

    fetchNotificationCount();
    const timer = setInterval(fetchNotificationCount, 15000); // Check every 15s

    // Setup Socket.IO client for real-time toasts
    try {
      const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
      socketRef.current = io(base, { transports: ["websocket"] });
      // join user's room once connected
      socketRef.current.on("connect", () => {
        if (user && socketRef.current) socketRef.current.emit("join", { userId: user._id });
      });

      socketRef.current.on("newTransferRequest", (payload) => {
        addToast({ title: "New Transfer Request", message: payload?.request?.requestId || "You have a new transfer request" });
        fetchNotificationCount();
      });

      socketRef.current.on("requestStatusChanged", (payload) => {
        addToast({ title: "Request Update", message: payload?.request?.requestId ? `${payload.request.requestId} is now ${payload.request.status}` : "A request status changed" });
        fetchNotificationCount();
      });

      socketRef.current.on("stockUpdated", (payload) => {
        addToast({ title: "Stock Updated", message: payload?.medicineId ? `Stock updated for medicine ${payload.medicineId}` : "Stock changed" });
        fetchNotificationCount();
      });
      socketRef.current.on("emergencyCreated", (payload) => {
        addToast({ title: "EMERGENCY", message: payload?.request?.requestId ? `Emergency ${payload.request.requestId} nearby — respond immediately` : 'Emergency nearby', severity: 'emergency', duration: 15000 });
        fetchNotificationCount();
      });
    } catch (err) {
      console.warn("Socket init failed:", err);
    }

    return () => {
      clearInterval(timer);
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [user]);

  // Construct Dynamic Navigation Menu items
  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "My Inventory", path: "/inventory", icon: Boxes },
    { name: "Expiry Alerts", path: "/expiry", icon: AlertTriangle },
    { name: "Low Stock", path: "/lowstock", icon: FolderMinus },
    { name: "Nearby Pharmacies", path: "/nearby", icon: MapPin },
    { name: "Transfer Requests", path: "/transfers", icon: RefreshCw },
    { name: "Reports Dashboard", path: "/reports", icon: BarChart3 },
    { name: "Analytics Dashboard", path: "/analytics", icon: TrendingUp },
  ];

  // Append Admin options conditionally
  if (user && user.role === "Admin") {
    navItems.push({ name: "Admin Panel", path: "/admin", icon: ShieldAlert });
  }

  // Common additional tabs
  navItems.push(
    { name: "About System", path: "/about", icon: HelpCircle },
    { name: "Settings", path: "/settings", icon: Settings },
    { name: "Contact Support", path: "/contact", icon: Mail },
    { name: "Profile", path: "/profile", icon: User }
  );

  if (!user) {
    return <div className="min-h-screen bg-slate-950 text-slate-100">{children}</div>;
  }

  const currentTitle = navItems.find((n) => n.path === location.pathname)?.name || "MediShare";

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-slate-800 flex flex-col justify-between p-5 shrink-0">
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo / Title */}
          <div className="flex items-center gap-2 mb-6 shrink-0">
            <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/40">
              <Pill className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                MediShare
              </h1>
              <p className="text-[8px] text-slate-400 uppercase tracking-widest leading-none">
                Smart Medicine Network
              </p>
            </div>
          </div>

          {/* Store Info widget */}
          <div className="mb-4 p-2.5 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center gap-3 shrink-0">
            <div className="h-8 w-8 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center font-bold text-emerald-400 text-xs uppercase">
              {user.name.slice(0, 2)}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold truncate leading-none mb-1">{user.name}</h4>
              <p className="text-[9px] text-emerald-400 font-medium flex items-center gap-1 leading-none">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                {user.role}
              </p>
            </div>
          </div>

          {/* Navigation Links - Scrollable if overflow */}
          <nav className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs transition-all duration-250 ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-300 border border-emerald-500/20 font-bold shadow shadow-emerald-500/5"
                      : "text-slate-400 hover:bg-slate-900/40 hover:text-slate-200"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-emerald-400" : ""}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / Logout */}
        <div className="pt-3 border-t border-slate-900 shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2 w-full text-left rounded-lg text-xs text-rose-450 hover:bg-rose-950/20 hover:text-rose-450 transition border border-transparent hover:border-rose-950/40"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
        {/* Header */}
        <header className="h-16 border-b border-slate-900/80 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="font-bold text-sm">
              {currentTitle}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Notifications Bell */}
            <Link
              to="/notifications"
              className="relative p-2 text-slate-450 hover:text-slate-200 hover:bg-slate-900/50 rounded-xl border border-transparent hover:border-slate-800 transition"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-emerald-500 text-slate-950 font-black text-[9px] rounded-full flex items-center justify-center animate-bounce">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            {/* Location coordinates */}
            <div className="flex items-center gap-2 text-[10px] text-slate-500 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>GPS: {user.location?.latitude.toFixed(4)}, {user.location?.longitude.toFixed(4)}</span>
            </div>
          </div>
        </header>

        {/* Scrollable View Area */}
        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
      {toasts.length > 0 && <Toast toasts={toasts} removeToast={removeToast} onToastClick={handleToastClick} />}
    </div>
  );
};

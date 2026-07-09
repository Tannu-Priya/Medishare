import React, { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { User, Mail, Shield, MapPin, Calendar, HeartHandshake } from "lucide-react";

export default function Profile() {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="h-20 w-20 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center font-bold text-3xl text-emerald-400 uppercase shrink-0">
            {user.name.slice(0, 2)}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-sm text-emerald-400 font-semibold">{user.role}</p>
            <p className="text-xs text-slate-400">Registered member of MediShare Network</p>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-6">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400 border-b border-slate-900 pb-3">
          Account Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Email Address</p>
              <p className="text-sm text-slate-200 mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Access Role</p>
              <p className="text-sm text-slate-200 mt-0.5">{user.role}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Street Address</p>
              <p className="text-sm text-slate-200 mt-0.5">{user.address || "No address listed"}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">GPS Coordinates</p>
              <p className="text-sm text-slate-200 mt-0.5">
                Lat: {user.location?.latitude.toFixed(4)}, Lng: {user.location?.longitude.toFixed(4)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 bg-emerald-950/10 border-emerald-500/10">
        <HeartHandshake className="h-8 w-8 text-emerald-400 shrink-0" />
        <div>
          <h4 className="font-semibold text-sm text-slate-200">Redistribution Logistics Status</h4>
          <p className="text-xs text-slate-400 mt-1">
            Your facility coordinates are active. Nearby stores, hospitals, and NGOs can locate you in the network graph to initiate transfer requests when needed.
          </p>
        </div>
      </div>
    </div>
  );
}

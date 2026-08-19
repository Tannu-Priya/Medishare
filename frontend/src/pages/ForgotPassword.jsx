import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Pill, Mail, ArrowLeft, Send, CheckCircle } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    // Simulate API request
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative font-sans text-slate-100">
      {/* Background decoration */}
      <div className="absolute w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Brand logo header */}
      <div className="flex items-center gap-2 mb-8">
        <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/40">
          <Pill className="h-6 w-6 text-emerald-400" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            MediShare
          </h1>
          <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-none">Smart Medicine Network</p>
        </div>
      </div>

      {/* Card Body */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-slate-900 shadow-xl space-y-6">
        <div className="space-y-2 text-center">
          <h2 className="text-xl font-bold text-slate-200">Reset Password</h2>
          <p className="text-xs text-slate-400">
            {!submitted
              ? "Provide your registered email address and we'll dispatch a secure recovery token."
              : "Instructions have been dispatched successfully."}
          </p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-[10px] font-bold text-slate-400 uppercase">
                Registered Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pharmacy.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg hover:shadow-emerald-500/10 text-slate-950 text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
            >
              {loading ? (
                <span className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Reset Link
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center py-4">
            <div className="inline-flex p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 mb-2">
              <CheckCircle className="h-6 w-6" />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              We have dispatched a password recovery email to <strong className="text-slate-200">{email}</strong>. Check your inbox and spam folders for instructions.
            </p>
          </div>
        )}

        {/* Back Link */}
        <div className="border-t border-slate-900 pt-4 text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

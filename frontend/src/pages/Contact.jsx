import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle, HelpCircle } from "lucide-react";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSent(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 1200);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-100">Get in Touch</h2>
        <p className="text-[11px] text-slate-500 mt-1">
          Have an issue with the medicine transfer pool? Reach out to our technical support team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Info Grid (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-900 space-y-4">
            <h3 className="text-xs font-bold text-slate-200 border-b border-slate-900 pb-2">Support Channels</h3>
            
            <div className="space-y-3.5 text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Email Support</p>
                  <p className="text-slate-300">support@medishare.org</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Call Helpdesk</p>
                  <p className="text-slate-300">+91 80 4910 2854</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">HQ Location</p>
                  <p className="text-slate-300">Bangalore Central, Karnataka</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-900 space-y-3.5">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-emerald-400" /> FAQ Quick Help
            </h3>
            <div className="space-y-3 text-[11px] leading-relaxed text-slate-400">
              <div>
                <p className="font-semibold text-slate-300">How long do transfers stay pending?</p>
                <p>Receivers have 48 hours to accept, or the sender stock automatically auto-rejects to save transfer delays.</p>
              </div>
              <div>
                <p className="font-semibold text-slate-300">What is local range bounds?</p>
                <p>By default, pharmacies within 10 km can locate your node and see shared medicines.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form (8 Cols) */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-slate-900">
          {sent ? (
            <div className="text-center py-16 space-y-4">
              <div className="inline-flex p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-200">Message Dispatched!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Your support message has been queued in our system. A project administrator will review it shortly.
              </p>
              <button
                onClick={() => setSent(false)}
                className="px-4 py-2 border border-slate-800 text-xs font-bold rounded-xl hover:bg-slate-900 transition"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-xs font-bold text-slate-200 border-b border-slate-900 pb-2">Support Message</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 bg-slate-900/50 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 transition"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Your Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    className="w-full px-3 py-2 bg-slate-900/50 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g., Medicine lookup issue"
                  className="w-full px-3 py-2 bg-slate-900/50 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Message Body</label>
                <textarea
                  required
                  rows="5"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Explain your problem..."
                  className="w-full px-3 py-2 bg-slate-900/50 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 transition resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl hover:shadow transition disabled:opacity-50"
              >
                {loading ? (
                  <span className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Inquiry
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

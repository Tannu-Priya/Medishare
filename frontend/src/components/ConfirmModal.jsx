import React, { useState, useEffect } from 'react';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel }) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) setNote('');
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="font-bold text-sm text-slate-100">{title}</h3>
        <p className="text-xs text-slate-400 mt-2">{message}</p>

        <label className="block mt-4 text-[11px] text-slate-300">Optional note</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} className="w-full mt-2 p-2 bg-slate-950 border border-slate-800 rounded-md text-sm text-slate-100" rows={3} />

        <div className="mt-4 flex justify-end gap-3">
          <button onClick={() => onCancel && onCancel()} className="px-3 py-2 rounded-lg text-sm border border-slate-800 hover:bg-slate-900">{cancelLabel}</button>
          <button onClick={() => onConfirm && onConfirm(note)} className="px-3 py-2 rounded-lg text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

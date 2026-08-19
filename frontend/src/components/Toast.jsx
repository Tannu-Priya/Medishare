import React, { useEffect } from 'react';

export const Toast = ({ toasts, removeToast, onToastClick }) => {
  useEffect(() => {
    const timers = toasts.map((t) => setTimeout(() => removeToast(t.id), t.duration || 4000));
    return () => timers.forEach((id) => clearTimeout(id));
  }, [toasts]);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => {
            if (onToastClick) onToastClick(t);
            removeToast(t.id);
          }}
          className={`max-w-sm px-4 py-2 rounded-lg shadow-lg text-slate-100 text-left focus:outline-none ${
            t.severity === 'emergency'
              ? 'bg-rose-700/95 border border-rose-500'
              : 'bg-slate-900/90 border border-slate-800'
          }`}
        >
          <div className="font-semibold text-sm">{t.title}</div>
          <div className="text-xs text-slate-100/80 mt-1">{t.message}</div>
        </button>
      ))}
    </div>
  );
};

export default Toast;

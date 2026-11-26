'use client';

import { useEffect, useState } from 'react';

import { useDashboard } from '@/state/dashboard-provider';
import type { Toast } from '@/shared/types';

function ToastItem({ toast }: { toast: Toast }) {
  const { dispatch } = useDashboard();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setLeaving(false));
    const fade = setTimeout(() => setLeaving(true), 3200);
    const remove = setTimeout(
      () => dispatch({ type: 'DISMISS_TOAST', id: toast.id }),
      3400,
    );

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fade);
      clearTimeout(remove);
    };
  }, [dispatch, toast.id]);

  return (
    <div
      className={`pointer-events-auto flex items-center gap-2.5 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700/80 transform transition-all duration-200 ${
        leaving ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
      <span>{toast.message}</span>
    </div>
  );
}

/**
 * Bottom-right toast stack.
 */
export function Toaster() {
  const { state } = useDashboard();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {state.toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}

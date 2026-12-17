import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ToastContainer({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg animate-slide-up ${
              isError
                ? 'bg-rose-600 text-white'
                : 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
            }`}
          >
            {isError ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 dark:text-emerald-600" />
            )}
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
import toast, { Toaster as HotToaster, type ToasterProps } from 'react-hot-toast';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';

/* ── Custom Toast Renderer ───────────────────────────────────────────── */
interface CustomToastOptions {
  title: string;
  description?: string;
}

function successToast({ title, description }: CustomToastOptions) {
  return toast.custom((t) => (
    <div
      className={cn(
        'flex items-start gap-3 max-w-sm w-full px-4 py-3 rounded-xl shadow-xl border',
        'bg-[var(--color-card)] border-[var(--color-success)]/30 shadow-black/15',
        t.visible ? 'animate-fade-in' : 'opacity-0 translate-y-2',
        'transition-all duration-300',
      )}
    >
      <CheckCircle2 className="h-5 w-5 text-[var(--color-success)] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
        {description && (
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="shrink-0 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  ));
}

function errorToast({ title, description }: CustomToastOptions) {
  return toast.custom((t) => (
    <div
      className={cn(
        'flex items-start gap-3 max-w-sm w-full px-4 py-3 rounded-xl shadow-xl border',
        'bg-[var(--color-card)] border-[var(--color-error)]/30 shadow-black/15',
        t.visible ? 'animate-fade-in' : 'opacity-0 translate-y-2',
        'transition-all duration-300',
      )}
    >
      <AlertCircle className="h-5 w-5 text-[var(--color-error)] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
        {description && (
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="shrink-0 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  ));
}

function infoToast({ title, description }: CustomToastOptions) {
  return toast.custom((t) => (
    <div
      className={cn(
        'flex items-start gap-3 max-w-sm w-full px-4 py-3 rounded-xl shadow-xl border',
        'bg-[var(--color-card)] border-[var(--color-cyan)]/30 shadow-black/15',
        t.visible ? 'animate-fade-in' : 'opacity-0 translate-y-2',
        'transition-all duration-300',
      )}
    >
      <Info className="h-5 w-5 text-[var(--color-cyan)] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
        {description && (
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="shrink-0 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  ));
}

function warningToast({ title, description }: CustomToastOptions) {
  return toast.custom((t) => (
    <div
      className={cn(
        'flex items-start gap-3 max-w-sm w-full px-4 py-3 rounded-xl shadow-xl border',
        'bg-[var(--color-card)] border-[var(--color-warning)]/30 shadow-black/15',
        t.visible ? 'animate-fade-in' : 'opacity-0 translate-y-2',
        'transition-all duration-300',
      )}
    >
      <AlertTriangle className="h-5 w-5 text-[var(--color-warning)] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
        {description && (
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="shrink-0 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  ));
}

/* ── Themed Toaster Component ────────────────────────────────────────── */
function NexoraToaster(props: Partial<ToasterProps>) {
  return (
    <HotToaster
      position="top-right"
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--color-card)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border)',
          borderRadius: '0.75rem',
          fontSize: '0.875rem',
          fontWeight: '500',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
        },
        success: {
          iconTheme: { primary: 'var(--color-success)', secondary: 'white' },
        },
        error: {
          iconTheme: { primary: 'var(--color-error)', secondary: 'white' },
          duration: 5000,
        },
      }}
      {...props}
    />
  );
}

NexoraToaster.displayName = 'NexoraToaster';

/* ── Convenience namespace ───────────────────────────────────────────── */
const nexoraToast = {
  success: successToast,
  error: errorToast,
  info: infoToast,
  warning: warningToast,
  dismiss: toast.dismiss,
  promise: toast.promise,
  raw: toast,
};

export {
  NexoraToaster,
  nexoraToast,
  successToast,
  errorToast,
  infoToast,
  warningToast,
  type CustomToastOptions,
};
export default NexoraToaster;

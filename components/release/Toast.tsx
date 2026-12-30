'use client';

interface ToastProps {
  message: string | null;
}

export default function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-[110] -translate-x-1/2 md:bottom-8"
    >
      <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#111114] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F5F7] shadow-2xl">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F5F5F7]" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
}

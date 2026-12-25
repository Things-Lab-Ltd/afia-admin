"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "./cn";

// Bottom sheet on phones, centred dialog on larger screens.
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  // Rendered at the end of <body>, not where it's used: a parent with a blur, transform or filter
  // (like a frosted top bar) would otherwise trap the sheet inside itself instead of the screen.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close" />
      <div
        className={cn(
          "relative flex max-h-[90dvh] w-full animate-sheet-up flex-col rounded-t-[28px] bg-white shadow-float sm:max-w-md sm:animate-pop sm:rounded-[28px]",
          className
        )}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-stone-200 sm:hidden" />
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="flex size-9 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="pb-safe-5 border-t border-stone-100 px-5 pt-4">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

const noop = () => () => {};

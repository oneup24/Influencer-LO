'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface ModalShellProps {
  open: boolean;
  children: ReactNode;
  /** Extra classes for the white panel (width / scroll behaviour). */
  panelClassName?: string;
}

/**
 * Shared modal chrome.
 *
 * Mirrors the legacy overlay markup:
 * `fixed inset-0 z-50 hidden items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs`
 * The overlay does NOT close on backdrop click, matching the legacy behaviour.
 */
export function ModalShell({ open, children, panelClassName }: ModalShellProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div
        className={cn(
          'bg-white rounded-2xl w-full border border-slate-200 overflow-hidden',
          panelClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

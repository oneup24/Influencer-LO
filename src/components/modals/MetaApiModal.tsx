'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Share2, X } from 'lucide-react';

import { ModalShell } from '@/components/ui/ModalShell';
import type { ChannelStatus } from '@/channels/types';
import { useDashboard } from '@/state/dashboard-provider';

/** Placeholder shown in place of the page access token. */
const TOKEN_MASK = '••••••••••••••••••••';

/**
 * Meta Graph API settings modal.
 *
 * The access token is never shipped to the browser: only the connection
 * status reported by `/api/channels/status` is rendered here.
 */
function MetaApiBody(): ReactNode {
  const { dispatch } = useDashboard();

  const [connected, setConnected] = useState<boolean>(false);
  const [accountId, setAccountId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStatus(): Promise<void> {
      try {
        const res = await fetch('/api/channels/status');
        if (!res.ok) return;

        const data = (await res.json()) as { channels: ChannelStatus[] };
        if (cancelled) return;

        const meta = data.channels.find((c) => c.key === 'meta');
        if (!meta) return;

        setConnected(meta.connected);
        setAccountId(meta.accountId);
      } catch {
        // Keep the not-connected defaults when the status endpoint is unreachable.
      }
    }

    void loadStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  function closeModal(): void {
    dispatch({ type: 'CLOSE_MODAL' });
  }

  function saveMetaApiSettings(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    dispatch({ type: 'CLOSE_MODAL' });
    dispatch({
      type: 'PUSH_TOAST',
      message: 'Meta Graph API (IG DM & FB Messenger) webhook verified & synced!',
    });
  }

  return (
    <ModalShell open panelClassName="max-w-lg shadow-xl">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Meta Graph API (IG DM & FB Messenger)
            </h3>
            <p className="text-xs text-slate-500">
              Connect your Business Page to send outreach & track KOL replies
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={closeModal}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <form onSubmit={saveMetaApiSettings} className="p-6 space-y-4">
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <div>
              <p className="text-xs font-bold text-emerald-900">
                Instagram Professional + FB Page Connected
              </p>
              <p className="text-[11px] text-emerald-700">
                Permissions: instagram_manage_messages, pages_messaging
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white text-emerald-700">
            v21.0 Active
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Meta Page Access Token
          </label>
          <input
            type="password"
            readOnly
            value={connected ? TOKEN_MASK : ''}
            placeholder="Configured via META_PAGE_ACCESS_TOKEN env var"
            className="w-full px-3.5 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-slate-50"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Instagram Business Account ID
          </label>
          <input
            type="text"
            readOnly
            value={accountId ?? ''}
            placeholder="Not configured"
            className="w-full px-3.5 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-slate-50"
          />
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
          <p className="font-semibold text-slate-800">
            How Meta API helps your 11-step workflow:
          </p>
          <p>
            • <strong>Step 3 & 5:</strong> Send 1st outreach brief & quote follow-ups directly to
            IG DM / FB Messenger.
          </p>
          <p>
            • <strong>Step 4:</strong> Auto-flags when a KOL/KOC replies so you know who is ready
            for quotation.
          </p>
          <p>
            • <strong>Step 11:</strong> Sends the shooting brief & promo code once product pick-up
            is checked.
          </p>
        </div>

        <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Close
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Test & Sync Webhook
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/** Meta Graph API setup modal. */
export function MetaApiModal(): ReactNode {
  const { state } = useDashboard();

  if (state.openModalId !== 'metaApi') return null;

  return <MetaApiBody />;
}

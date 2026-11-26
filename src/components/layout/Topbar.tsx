'use client';

import { Copy, Menu, Search, UserPlus } from 'lucide-react';

import { InstagramIcon } from '@/components/ui/BrandIcon';

import { copyToClipboard } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';

interface TopbarProps {
  onOpenSidebar: () => void;
}

export function Topbar({ onOpenSidebar }: TopbarProps) {
  const { state, dispatch } = useDashboard();

  const handleCopyShortlist = async () => {
    const scoped =
      state.selectedClientId === 'ALL'
        ? state.kolPipeline
        : state.kolPipeline.filter((k) => k.clientId === state.selectedClientId);

    if (scoped.length === 0) {
      dispatch({ type: 'PUSH_TOAST', message: 'No KOLs in the current view to copy.' });
      return;
    }

    const lines = scoped.map((k, idx) => {
      const c = state.clientCampaigns.find((cl) => cl.id === k.clientId);
      return `${idx + 1}. ${k.name} (${k.profileUrl} | ${k.platform}) — ${k.dealType}: ${k.quoteAmount} [${c?.client || ''}]`;
    });

    const textToCopy = `KOL/KOC Campaign Shortlist for Final Confirmation:\n\n${lines.join('\n')}`;
    await copyToClipboard(textToCopy);

    dispatch({
      type: 'PUSH_TOAST',
      message: `Copied ${scoped.length} KOLs + quotes to clipboard for your client!`,
    });
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 flex-1 max-w-lg">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search Input */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={state.searchQuery}
            onChange={(e) => dispatch({ type: 'SET_SEARCH', query: e.target.value })}
            placeholder="Search KOL name, profile URL, client, promo code..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
          />
        </div>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'discoverIg' })}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-pink-200 bg-pink-50 hover:bg-pink-100 text-xs font-semibold text-pink-700 transition cursor-pointer"
        >
          <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
          <span>Filter IG KOCs</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'metaApi' })}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="hidden md:inline">IG DM / FB API</span>
          <span className="md:hidden">Meta API</span>
        </button>

        <button
          type="button"
          onClick={handleCopyShortlist}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 transition cursor-pointer"
          title="Copy formatted KOL shortlist + quotes to paste to client"
        >
          <Copy className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Copy List for Client</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'addKol' })}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add KOL/KOC</span>
        </button>
      </div>
    </header>
  );
}

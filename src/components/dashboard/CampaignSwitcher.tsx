'use client';

import { FolderPlus } from 'lucide-react';

import { useDashboard } from '@/state/dashboard-provider';

export function CampaignSwitcher() {
  const { state, dispatch } = useDashboard();

  return (
    <section className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            KOL / KOC Campaign Operations
          </h1>
          <p className="text-xs text-slate-500">
            Track every creator from 1st outreach (Step 3) to product pick-up &amp; promo code
            dispatch (Step 11).
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'newBrief' })}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-xs font-semibold text-slate-700 transition cursor-pointer"
        >
          <FolderPlus className="w-3.5 h-3.5 text-indigo-600" />
          + New Client Brief (Step 1)
        </button>
      </div>

      {/* Client Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {state.clientCampaigns.map((c) => {
          const count =
            c.id === 'ALL'
              ? state.kolPipeline.length
              : state.kolPipeline.filter((k) => k.clientId === c.id).length;
          const isSelected = state.selectedClientId === c.id;

          return (
            <button
              key={c.id}
              type="button"
              onClick={() => dispatch({ type: 'SELECT_CLIENT', clientId: c.id })}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>{c.client}</span>
              {c.id !== 'ALL' && (
                <span className="opacity-75 font-normal hidden sm:inline">• {c.campaign}</span>
              )}
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

'use client';

import { ExternalLink, MessageCircle, SlidersHorizontal } from 'lucide-react';

import { filterPipeline, selectClientScopedKols } from '@/domain/selectors';
import { STEP_META } from '@/domain/step-meta';
import { PLATFORM_FILTER_OPTIONS } from '@/domain/templates';
import { getPlatformBadge, initials, stripProtocol } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import { STAGE_TABS } from '@/domain/step-meta';

export function PipelineTable() {
  const { state, dispatch } = useDashboard();

  const clientScoped = selectClientScopedKols(state.kolPipeline, state.selectedClientId);

  const rows = filterPipeline(clientScoped, {
    stage: state.selectedStageFilter,
    platform: state.selectedPlatformFilter,
    search: state.searchQuery,
    clients: state.clientCampaigns,
  });

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Stage Filter Tabs */}
      <div className="p-4 sm:px-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {STAGE_TABS.map((tab) => {
            const isActive = state.selectedStageFilter === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                data-stage={tab.value}
                onClick={() => dispatch({ type: 'SET_STAGE_FILTER', stage: tab.value })}
                className={`stage-tab px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="platformFilterSelect"
            className="text-xs font-medium text-slate-500 whitespace-nowrap"
          >
            Channel:
          </label>
          <select
            id="platformFilterSelect"
            value={state.selectedPlatformFilter}
            onChange={(e) =>
              dispatch({
                type: 'SET_PLATFORM_FILTER',
                platform: e.target.value as typeof state.selectedPlatformFilter,
              })
            }
            className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {PLATFORM_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/70">
              <th className="py-3.5 px-5">KOL / KOC &amp; Channel</th>
              <th className="py-3.5 px-4">Client Campaign</th>
              <th className="py-3.5 px-4">Current Workflow Step</th>
              <th className="py-3.5 px-4">Quote / Barter</th>
              <th className="py-3.5 px-4">Product &amp; Brief Status</th>
              <th className="py-3.5 px-5 text-right">Quick Step Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500 text-sm">
                  No KOLs/KOCs in this stage right now. Click <strong>+ Add KOL/KOC</strong> to
                  start outreach!
                </td>
              </tr>
            ) : (
              rows.map((kol) => {
                const clientObj = state.clientCampaigns.find((c) => c.id === kol.clientId) ?? {
                  client: 'Client',
                  campaign: 'Campaign',
                };
                const meta = STEP_META[kol.step];
                const platformColor = getPlatformBadge(kol.platform);

                // Logistics & Brief mini-summary
                let statusLine: React.ReactNode;
                if (kol.step < 10) {
                  statusLine = (
                    <span className="text-xs text-slate-400">Awaiting Step 8–9 confirmation</span>
                  );
                } else if (kol.step === 10) {
                  statusLine = (
                    <div className="text-xs">
                      <span className="font-semibold text-purple-700">
                        {kol.fulfillmentMethod}:
                      </span>
                      <span className="text-slate-600">
                        {kol.fulfillmentDetail || 'Needs address / pickup slot'}
                      </span>
                    </div>
                  );
                } else {
                  statusLine = (
                    <div className="space-y-0.5 text-xs">
                      <p
                        className={`font-medium ${
                          kol.briefCodeSent ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {kol.briefCodeSent
                          ? '✓ Brief & Code Sent'
                          : '● Ready to Send Brief & Code'}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {kol.promoCode ? `Code: ${kol.promoCode}` : 'No promo code set yet'}
                      </p>
                    </div>
                  );
                }

                return (
                  <tr
                    key={kol.id}
                    onClick={() =>
                      dispatch({ type: 'OPEN_MODAL', modalId: 'kolDetail', kolId: kol.id })
                    }
                    className="hover:bg-slate-50/90 transition cursor-pointer group"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {initials(kol.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition">
                              {kol.name}
                            </p>
                            <span
                              className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${platformColor}`}
                            >
                              {kol.platform}
                            </span>
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600">
                              <MessageCircle className="w-2.5 h-2.5 text-indigo-500" />
                              {kol.dmChannel}
                            </span>
                          </div>
                          <a
                            href={kol.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 hover:underline truncate max-w-[240px] sm:max-w-xs"
                          >
                            <span className="truncate">{stripProtocol(kol.profileUrl)}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          <p className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                            {kol.lastDmNote}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <p className="text-xs font-semibold text-slate-800">{clientObj.client}</p>
                      <p className="text-[11px] text-slate-500">{clientObj.campaign}</p>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <p className="text-xs font-semibold text-slate-800">{kol.quoteAmount}</p>
                      <p className="text-[11px] text-slate-500">{kol.dealType}</p>
                    </td>

                    <td className="py-4 px-4">{statusLine}</td>

                    <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => dispatch({ type: 'OPEN_DM_DRAWER', kolIds: [kol.id] })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-600 text-pink-700 hover:text-white text-xs font-semibold transition cursor-pointer"
                          title="Open Live DM Console"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>DM</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => dispatch({ type: 'ADVANCE_KOL_STEP', id: kol.id })}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold transition cursor-pointer"
                        >
                          {meta.nextBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: 'OPEN_MODAL', modalId: 'kolDetail', kolId: kol.id })
                          }
                          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          title="Edit Full Details"
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

'use client';

import { useState, type ReactNode } from 'react';
import { ExternalLink, Send, X } from 'lucide-react';

import { ModalShell } from '@/components/ui/ModalShell';
import { InstagramIcon } from '@/components/ui/BrandIcon';
import { igDiscoveryPool } from '@/data/seed';
import { cn, initials } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import type { FollowerTier } from '@/shared/types';

const NICHE_OPTIONS: string[] = [
  'Skincare & Beauty',
  'Food & Cafe',
  'Fitness & Wellness',
  'Fashion & Lifestyle',
];

const TIER_OPTIONS: { value: FollowerTier; label: string }[] = [
  { value: 'NANO', label: 'Nano KOC (1K – 10K)' },
  { value: 'MICRO', label: 'Micro KOC (10K – 50K)' },
  { value: 'MID', label: 'Mid-Tier KOL (50K+)' },
];

const ENGAGEMENT_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Any Engagement Rate' },
  { value: 3, label: '3.0%+ (Healthy)' },
  { value: 5, label: '5.0%+ (High KOC)' },
];

/**
 * IG KOC discovery & filter modal.
 *
 * Mounted only while the modal is open, so the filters start from their defaults.
 */
function DiscoverIgBody(): ReactNode {
  const { state, dispatch } = useDashboard();

  const clientOptions = state.clientCampaigns.filter((c) => c.id !== 'ALL');
  const defaultClientId =
    state.selectedClientId !== 'ALL' &&
    clientOptions.some((c) => c.id === state.selectedClientId)
      ? state.selectedClientId
      : (clientOptions[0]?.id ?? '');

  const [keyword, setKeyword] = useState<string>('');
  const [niche, setNiche] = useState<string>('ALL');
  const [tier, setTier] = useState<FollowerTier | 'ALL'>('ALL');
  const [minEr, setMinEr] = useState<number>(0);
  const [targetClientId, setTargetClientId] = useState<string>(defaultClientId);

  const normalizedKeyword = keyword.toLowerCase().trim();

  const matches = igDiscoveryPool.filter((koc) => {
    const matchKeyword =
      !normalizedKeyword ||
      koc.name.toLowerCase().includes(normalizedKeyword) ||
      koc.profileUrl.toLowerCase().includes(normalizedKeyword) ||
      koc.bio.toLowerCase().includes(normalizedKeyword) ||
      koc.niche.toLowerCase().includes(normalizedKeyword);
    const matchNiche = niche === 'ALL' || koc.niche === niche;
    const matchTier = tier === 'ALL' || koc.tier === tier;
    const matchEr = koc.engagementRate >= minEr;

    return matchKeyword && matchNiche && matchTier && matchEr;
  });

  function closeModal(): void {
    dispatch({ type: 'CLOSE_MODAL' });
  }

  function toggleSelection(discoveryId: string): void {
    dispatch({ type: 'TOGGLE_DISCOVERY_SELECT', discoveryId });
  }

  function directDmSingleDiscoveryKoc(discoveryId: string): void {
    dispatch({
      type: 'START_DISCOVERY_DM',
      discoveryIds: [discoveryId],
      clientId: targetClientId,
    });
  }

  function startDmWithSelectedIgKocs(): void {
    if (state.selectedDiscoveryIds.length === 0) {
      dispatch({ type: 'PUSH_TOAST', message: 'Please select at least 1 Instagram KOC first.' });
      return;
    }

    dispatch({
      type: 'START_DISCOVERY_DM',
      discoveryIds: state.selectedDiscoveryIds,
      clientId: targetClientId,
      clearSelection: true,
    });
  }

  return (
    <ModalShell
      open
      panelClassName="max-w-4xl max-h-[90vh] flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-pink-50/80 via-white to-indigo-50/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white flex items-center justify-center shadow-xs">
            <InstagramIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Filter & Select Instagram KOCs</h3>
            <p className="text-xs text-slate-500">
              Filter IG creators by niche, follower tier & engagement, then select to DM directly
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={closeModal}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* IG Filter Controls */}
      <div className="p-4 sm:px-6 bg-slate-50/80 border-b border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Keyword / Bio / Location
          </label>
          <input
            type="text"
            placeholder="e.g. skincare, HK, cafe..."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Content Niche</label>
          <select
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
          >
            <option value="ALL">All Niches</option>
            {NICHE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Follower Tier (KOC / KOL)
          </label>
          <select
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500"
            value={tier}
            onChange={(e) => setTier(e.target.value as FollowerTier | 'ALL')}
          >
            <option value="ALL">All Follower Sizes</option>
            {TIER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Min Engagement Rate
          </label>
          <select
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-pink-500"
            value={minEr}
            onChange={(e) => setMinEr(Number(e.target.value))}
          >
            {ENGAGEMENT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filtered IG Accounts List */}
      <div className="p-4 sm:px-6 overflow-y-auto flex-1 space-y-2.5">
        {matches.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No Instagram KOCs match these filters. Try broadening your niche or follower tier.
          </div>
        ) : (
          matches.map((koc) => {
            const isChecked = state.selectedDiscoveryIds.includes(koc.id);
            const alreadyInPipeline = state.kolPipeline.some(
              (p) => p.profileUrl.toLowerCase() === koc.profileUrl.toLowerCase(),
            );

            return (
              <div
                key={koc.id}
                onClick={() => toggleSelection(koc.id)}
                className={cn(
                  'p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3',
                  isChecked
                    ? 'border-pink-400 bg-pink-50/40'
                    : 'border-slate-200 hover:border-slate-300 bg-white',
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggleSelection(koc.id)}
                    className="w-4 h-4 rounded text-pink-600 focus:ring-pink-500 cursor-pointer"
                  />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {initials(koc.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">{koc.name}</span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-pink-50 text-pink-700">
                        {koc.niche}
                      </span>
                      {alreadyInPipeline ? (
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-emerald-50 text-emerald-700">
                          In Pipeline
                        </span>
                      ) : null}
                    </div>
                    <a
                      href={koc.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1 truncate max-w-xs sm:max-w-md"
                    >
                      <span className="truncate">{koc.profileUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{koc.bio}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-bold text-slate-900">
                      {koc.followersLabel}{' '}
                      <span className="font-normal text-slate-400">followers</span>
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-600">
                      {koc.engagementRate}% ER
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      directDmSingleDiscoveryKoc(koc.id);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-pink-600 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    DM Now
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Selection & Direct DM Action Bar */}
      <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-semibold text-slate-700">
            <span className="text-pink-600 font-bold">{state.selectedDiscoveryIds.length}</span> IG
            KOC(s) selected
          </span>
          <span className="text-slate-300">|</span>
          <label htmlFor="discoveryTargetClient" className="text-xs text-slate-500">
            Assign to Brief:
          </label>
          <select
            id="discoveryTargetClient"
            className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 text-slate-800"
            value={targetClientId}
            onChange={(e) => setTargetClientId(e.target.value)}
          >
            {clientOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.client} — {c.campaign}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'CLEAR_DISCOVERY_SELECTION' })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={startDmWithSelectedIgKocs}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Direct DM Selected KOCs</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/** Discover & filter IG KOCs modal (Step 2 → Step 3). */
export function DiscoverIgModal(): ReactNode {
  const { state } = useDashboard();

  if (state.openModalId !== 'discoverIg') return null;

  return <DiscoverIgBody />;
}

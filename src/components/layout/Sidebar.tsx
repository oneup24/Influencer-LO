'use client';

import {
  LayoutDashboard,
  Package,
  Send,
  Settings2,
  Ticket,
  UserCheck,
  Workflow,
  X,
} from 'lucide-react';

import { InstagramIcon } from '@/components/ui/BrandIcon';

import { selectStageCounts } from '@/domain/selectors';
import { useChannelStatus } from '@/lib/use-channel-status';
import { cn } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import type { StageFilter } from '@/shared/types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  stage: StageFilter;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: 'outreach' | 'client' | 'logistics' | 'brief';
  badgeClassName?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    stage: 'ALL',
    label: "Today's Command Home",
    icon: LayoutDashboard,
  },
  {
    stage: 'OUTREACH',
    label: 'Outreach & Quotes',
    icon: Send,
    badge: 'outreach',
    badgeClassName: 'bg-amber-100 text-amber-700',
  },
  {
    stage: 'CLIENT_REVIEW',
    label: 'Client Shortlist',
    icon: UserCheck,
    badge: 'client',
    badgeClassName: 'bg-sky-100 text-sky-700',
  },
  {
    stage: 'LOGISTICS',
    label: 'Product & Pickup',
    icon: Package,
    badge: 'logistics',
    badgeClassName: 'bg-purple-100 text-purple-700',
  },
  {
    stage: 'POST_PICKUP',
    label: 'Brief & Promo Codes',
    icon: Ticket,
    badge: 'brief',
    badgeClassName: 'bg-emerald-100 text-emerald-700',
  },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const { state, dispatch } = useDashboard();
  const { meta } = useChannelStatus();

  const counts = selectStageCounts(state.kolPipeline);
  const badgeValue: Record<NonNullable<NavItem['badge']>, number> = {
    outreach: counts.outreach,
    client: counts.clientReview,
    logistics: counts.logistics,
    brief: counts.briefCode,
  };

  const handleNav = (stage: StageFilter) => {
    dispatch({ type: 'SET_STAGE_FILTER', stage });
    // Close the mobile drawer when the viewport is narrow.
    if (window.innerWidth < 1024) onClose();
  };

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out flex flex-col justify-between',
        'lg:translate-x-0 lg:static lg:inset-0',
        open ? 'translate-x-0' : '-translate-x-full',
      )}
    >
      <div>
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <Workflow className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Pulse<span className="text-indigo-600">KOL</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Client Briefs Quick List */}
        <div className="px-4 py-4 border-b border-slate-100">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Client Briefs (Step 1)
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'newBrief' })}
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              + New Brief
            </button>
          </div>
          <div className="space-y-1">
            {state.clientCampaigns
              .filter((c) => c.id !== 'ALL')
              .map((c) => {
                const count = state.kolPipeline.filter((k) => k.clientId === c.id).length;
                const isSelected = state.selectedClientId === c.id;

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => dispatch({ type: 'SELECT_CLIENT', clientId: c.id })}
                    className={cn(
                      'w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition cursor-pointer',
                      isSelected
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50',
                    )}
                  >
                    <div className="truncate pr-2">
                      <p className="truncate font-medium">{c.client}</p>
                      <p className="text-[10px] text-slate-400 truncate">{c.campaign}</p>
                    </div>
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600 shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="px-3 py-4 space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Daily Operations
          </p>

          <button
            type="button"
            onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'discoverIg' })}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-gradient-to-r from-pink-500/10 to-indigo-500/10 text-pink-700 hover:from-pink-500/15 hover:to-indigo-500/15 font-semibold text-sm transition cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <InstagramIcon className="w-4 h-4 text-pink-600" />
              Filter &amp; DM IG KOCs
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-pink-600 text-white">
              NEW
            </span>
          </button>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = state.selectedStageFilter === item.stage;

            return (
              <button
                key={item.stage}
                type="button"
                onClick={() => handleNav(item.stage)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition cursor-pointer',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={cn(
                      'px-2 py-0.5 text-xs font-semibold rounded-full',
                      item.badgeClassName,
                    )}
                  >
                    {badgeValue[item.badge]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom: Meta API Connection Status */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <button
          type="button"
          onClick={() => dispatch({ type: 'OPEN_MODAL', modalId: 'metaApi' })}
          className="w-full p-3 rounded-xl bg-slate-900 text-white cursor-pointer hover:bg-slate-800 transition text-left"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold flex items-center gap-1.5">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  meta?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400',
                )}
              />
              Meta Messaging API
            </span>
            <Settings2 className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-[11px] text-slate-300">
            {meta ? meta.detail : 'Checking connection…'}
          </p>
        </button>

        <div className="flex items-center gap-3 px-1">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
            ME
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">KOL Coordinator</p>
            <p className="text-[11px] text-slate-500 truncate">Multi-Client Workspace</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

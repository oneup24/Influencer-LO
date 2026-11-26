'use client';

import { ClipboardCheck, MessageCircle, Sparkles, Truck } from 'lucide-react';

import { selectClientScopedKols, selectStageCounts } from '@/domain/selectors';
import { cn } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import type { StageGroup } from '@/shared/types';

export function KpiCards() {
  const { state, dispatch } = useDashboard();

  // KPI totals are always client-scoped, never stage/platform/search filtered.
  const counts = selectStageCounts(selectClientScopedKols(state.kolPipeline, state.selectedClientId));

  const cards: {
    stage: StageGroup;
    tag: string;
    tagClassName: string;
    description: string;
    value: number;
    icon: typeof MessageCircle;
    iconWrap: string;
    iconColor: string;
    hoverBorder: string;
  }[] = [
    {
      stage: 'OUTREACH',
      tag: 'Steps 2–5 • Outreach',
      tagClassName: 'text-amber-700 bg-amber-50',
      description: 'Waiting 1st reply or quote/barter follow-up',
      value: counts.outreach,
      icon: MessageCircle,
      iconWrap: 'bg-amber-50 text-amber-600',
      iconColor: 'text-amber-600',
      hoverBorder: 'hover:border-amber-300',
    },
    {
      stage: 'CLIENT_REVIEW',
      tag: 'Steps 6–9 • Shortlist',
      tagClassName: 'text-sky-700 bg-sky-50',
      description: 'In campaign list • Pending client / KOL confirm',
      value: counts.clientReview,
      icon: ClipboardCheck,
      iconWrap: 'bg-sky-50 text-sky-600',
      iconColor: 'text-sky-600',
      hoverBorder: 'hover:border-sky-300',
    },
    {
      stage: 'LOGISTICS',
      tag: 'Step 10 • Logistics',
      tagClassName: 'text-purple-700 bg-purple-50',
      description: 'Fill delivery address or store pick-up details',
      value: counts.logistics,
      icon: Truck,
      iconWrap: 'bg-purple-50 text-purple-600',
      iconColor: 'text-purple-600',
      hoverBorder: 'hover:border-purple-300',
    },
    {
      stage: 'POST_PICKUP',
      tag: 'Step 11 • Brief & Code',
      tagClassName: 'text-emerald-700 bg-emerald-50',
      description: 'Product received • Send brief & promo code',
      value: counts.briefCode,
      icon: Sparkles,
      iconWrap: 'bg-emerald-50 text-emerald-600',
      iconColor: 'text-emerald-600',
      hoverBorder: 'hover:border-emerald-300',
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <button
            key={card.stage}
            type="button"
            onClick={() => dispatch({ type: 'SET_STAGE_FILTER', stage: card.stage })}
            className={cn(
              'text-left bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs transition cursor-pointer group',
              card.hoverBorder,
            )}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span
                className={cn(
                  'text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg',
                  card.tagClassName,
                )}
              >
                {card.tag}
              </span>
              <div
                className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center group-hover:scale-105 transition',
                  card.iconWrap,
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            <p className="text-xs text-slate-500 mt-1">{card.description}</p>
          </button>
        );
      })}
    </section>
  );
}

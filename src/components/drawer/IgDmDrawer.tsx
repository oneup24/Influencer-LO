'use client';

import { useEffect, useRef, useState, type ChangeEvent, type ReactElement } from 'react';
import {
  CircleCheck,
  ExternalLink,
  FolderCheck,
  MessageCircle,
  Send,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';

import { STEP_META } from '@/domain/step-meta';
import { DEAL_TYPE_OPTIONS, type DmTemplateKey } from '@/domain/templates';
import { cn, igWebDmUrl } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import type { DealType } from '@/shared/types';

/** Quick-template buttons shown above the composer. */
const QUICK_TEMPLATES: { key: DmTemplateKey; label: string; className: string }[] = [
  {
    key: 'step3',
    label: 'Step 3: 1st Brief',
    className:
      'px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-semibold whitespace-nowrap cursor-pointer',
  },
  {
    key: 'step5',
    label: 'Step 5: Ask Quote',
    className:
      'px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-800 text-[11px] font-semibold whitespace-nowrap cursor-pointer',
  },
  {
    key: 'step9',
    label: 'Step 9: Confirmed',
    className:
      'px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 text-[11px] font-semibold whitespace-nowrap cursor-pointer',
  },
  {
    key: 'step11',
    label: 'Step 11: Code',
    className:
      'px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold whitespace-nowrap cursor-pointer',
  },
];

/**
 * Slide-over "Direct Instagram DM Console".
 *
 * Faithful port of the legacy drawer markup
 * (`legacy/kol_campaign_management_dashboard.html`, lines 716-809) and its
 * JS behaviour (lines 1669-1907). All business logic (message history,
 * step auto-advance, quote fallback, toasts) lives in the dashboard reducer;
 * this component only renders and dispatches.
 */
export function IgDmDrawer(): ReactElement | null {
  const { state, dispatch } = useDashboard();

  const activeKolId = state.activeDmKolId;
  const activeKol = state.kolPipeline.find((k) => k.id === activeKolId);

  const chatRef = useRef<HTMLDivElement | null>(null);
  const lastRecipientId = useRef<string | null>(null);
  const [campaignSelectValue, setCampaignSelectValue] = useState<string>('');

  const messageCount = activeKol?.messages?.length ?? 0;

  // The campaign select is local state; it follows the active recipient.
  useEffect(() => {
    if (!activeKol) return;
    if (lastRecipientId.current === activeKol.id) return;
    lastRecipientId.current = activeKol.id;
    setCampaignSelectValue(activeKol.clientId);
  }, [activeKol]);

  // Keep the chat pinned to the newest message.
  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messageCount, activeKolId]);

  if (!activeKol) return null;

  const clientObj = state.clientCampaigns.find((c) => c.id === activeKol.clientId) ?? {
    client: 'Client',
    campaign: 'Campaign',
  };

  const campaignOptions = state.clientCampaigns.filter((c) => c.id !== 'ALL');
  // Fall back to the first option when the recipient's client is not listed.
  const selectedCampaignId = campaignOptions.some((c) => c.id === campaignSelectValue)
    ? campaignSelectValue
    : (campaignOptions[0]?.id ?? '');

  const isInCampaign = activeKol.step >= 6;
  const messages = activeKol.messages ?? [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg h-full flex flex-col overflow-y-auto shadow-2xl border-l border-slate-200">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Direct Instagram DM Console</h3>
              <p className="text-[11px] text-slate-500">
                Send outreach, follow up on quotes &amp; log replies automatically
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'CLOSE_DM_DRAWER' })}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Recipient Switcher Pills */}
        <div className="px-5 py-2.5 border-b border-slate-100 bg-white flex items-center gap-2 overflow-x-auto">
          {state.dmQueueKolIds.map((id) => {
            const kol = state.kolPipeline.find((k) => k.id === id);
            if (!kol) return null;
            const isActive = id === activeKolId;

            return (
              <button
                key={id}
                type="button"
                onClick={() => dispatch({ type: 'SWITCH_DM_RECIPIENT', kolId: id })}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer',
                  isActive
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70',
                )}
              >
                {kol.name}
              </button>
            );
          })}
        </div>

        {/* Active Recipient Profile & Meta Window Status */}
        <div className="px-5 py-3 bg-indigo-50/50 border-b border-indigo-100/80 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 truncate">{activeKol.name}</span>
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-white text-indigo-700 border border-indigo-200">
                {clientObj.client}
              </span>
            </div>
            <a
              href={activeKol.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-indigo-600 hover:underline truncate block"
            >
              {activeKol.profileUrl}
            </a>
          </div>
          <a
            href={igWebDmUrl(activeKol.profileUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1 shrink-0"
            title="Open Instagram Direct Web if 1st cold outreach requires manual initiation"
          >
            <span>ig.me Direct</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Step 6 Quick Action: Drop Agreed KOC into Destinated Campaign */}
        <div className="px-5 py-3 bg-emerald-50/70 border-b border-emerald-200/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              KOC Agreed? Drop into Campaign (Step 6)
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
              {STEP_META[activeKol.step].label}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <select
              value={selectedCampaignId}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setCampaignSelectValue(e.target.value)
              }
              className="sm:col-span-5 px-2.5 py-1.5 text-xs font-semibold bg-white border border-emerald-200 rounded-xl text-slate-800 focus:outline-none focus:border-emerald-500"
              title="Select destinated client campaign"
            >
              {campaignOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.client} — {c.campaign}
                </option>
              ))}
            </select>
            <select
              value={state.dmDealType}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                dispatch({ type: 'SET_DM_DEAL_TYPE', dealType: e.target.value as DealType })
              }
              className="sm:col-span-3 px-2 py-1.5 text-xs font-medium bg-white border border-emerald-200 rounded-xl text-slate-700 focus:outline-none focus:border-emerald-500"
            >
              {DEAL_TYPE_OPTIONS.map((dealType) => (
                <option key={dealType} value={dealType}>
                  {dealType}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={state.dmQuote}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                dispatch({ type: 'SET_DM_QUOTE', quote: e.target.value })
              }
              placeholder="Rate / Barter..."
              className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-emerald-200 rounded-xl text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'CONFIRM_KOC_INTO_CAMPAIGN', clientId: selectedCampaignId })
            }
            className={
              isInCampaign
                ? 'w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer'
                : 'w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer'
            }
          >
            {isInCampaign ? (
              <>
                <CircleCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>In Campaign List (Step {activeKol.step}) • Update Campaign / Terms</span>
              </>
            ) : (
              <>
                <FolderCheck className="w-3.5 h-3.5" />
                <span>Confirm &amp; Drop into Campaign List (Step 6)</span>
              </>
            )}
          </button>
        </div>

        {/* Live Chat History Bubbles */}
        <div ref={chatRef} className="flex-1 p-5 overflow-y-auto space-y-3 bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 text-slate-400">
              <Sparkles className="w-6 h-6 text-pink-400 mb-2" />
              <p className="text-xs font-semibold text-slate-600">Ready to send Step 3 1st Outreach</p>
              <p className="text-[11px] mt-1">
                Select a quick template below or type your campaign brief invite to{' '}
                {activeKol.name}.
              </p>
            </div>
          ) : (
            messages.map((m, index) => {
              if (m.sender === 'me') {
                return (
                  <div key={`me-${index}`} className="flex flex-col items-end">
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-indigo-600 text-white text-xs leading-relaxed shadow-xs">
                      {m.text}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">
                      You ({activeKol.dmChannel}) • {m.time}
                    </span>
                  </div>
                );
              }

              if (m.sender === 'kol') {
                return (
                  <div key={`kol-${index}`} className="flex flex-col items-start">
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-slate-200 text-slate-800 text-xs leading-relaxed shadow-xs">
                      {m.text}
                    </div>
                    <span className="text-[10px] text-emerald-600 font-medium mt-1">
                      {activeKol.name} • {m.time}
                    </span>
                  </div>
                );
              }

              return (
                <div key={`system-${index}`} className="text-center">
                  <span className="inline-block px-3 py-1 rounded-full bg-slate-200/70 text-[11px] text-slate-600">
                    {m.text}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Step Templates & Composer */}
        <div className="p-4 border-t border-slate-200 bg-white space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {QUICK_TEMPLATES.map((template) => (
                <button
                  key={template.key}
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'APPLY_DM_TEMPLATE', templateKey: template.key })
                  }
                  className={template.className}
                >
                  {template.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SIMULATE_KOL_REPLY' })}
              className="text-[11px] font-semibold text-indigo-600 hover:underline whitespace-nowrap cursor-pointer"
              title="Test receiving a reply from this KOC"
            >
              + Simulate Reply
            </button>
          </div>

          <div className="flex items-end gap-2">
            <textarea
              value={state.dmComposer}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                dispatch({ type: 'SET_DM_COMPOSER', text: e.target.value })
              }
              rows={2}
              placeholder="Write your IG DM message..."
              className="flex-1 p-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 resize-none"
            />
            <button
              type="button"
              onClick={() => dispatch({ type: 'SEND_DM_MESSAGE' })}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

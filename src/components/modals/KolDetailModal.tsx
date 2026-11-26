'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, MessageSquare, Package, Send, Ticket, X } from 'lucide-react';

import { ModalShell } from '@/components/ui/ModalShell';
import { STEP_SELECT_OPTIONS } from '@/domain/step-meta';
import {
  buildDetailTemplate,
  CLIENT_APPROVAL_OPTIONS,
  DEAL_TYPE_OPTIONS,
  DM_TEMPLATE_OPTIONS,
  type DmTemplateKey,
} from '@/domain/templates';
import { copyToClipboard, initials, normalizeUrl, stripProtocol } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import type {
  ClientApproval,
  DealType,
  FulfillmentMethod,
  Kol,
  StepNumber,
} from '@/shared/types';

/** Legacy option labels of the deal type select. */
const DEAL_TYPE_LABELS: Record<DealType, string> = {
  Paid: 'Paid Quote',
  Barter: 'Barter Deal',
  'Paid + Barter': 'Paid + Barter',
};

/** Picks the DM template that matches the KOL's current step. */
function pickTemplateKey(step: StepNumber): DmTemplateKey {
  if (step <= 4) return 'step3';
  if (step <= 6) return 'step5';
  if (step <= 10) return 'step9';
  return 'step11';
}

/**
 * KOL workflow inspector (Steps 2 – 11).
 *
 * The form body is mounted per KOL, so opening another KOL resets every field.
 */
function KolDetailBody({ kol }: { kol: Kol }): ReactNode {
  const { state, dispatch } = useDashboard();

  const clientObj = state.clientCampaigns.find((c) => c.id === kol.clientId) ?? {
    client: 'Client',
    campaign: 'Campaign',
  };

  const initialTemplate = pickTemplateKey(kol.step);

  const [profileUrl, setProfileUrl] = useState<string>(kol.profileUrl);
  const [step, setStep] = useState<StepNumber>(kol.step);
  const [dealType, setDealType] = useState<DealType>(kol.dealType);
  const [quoteAmount, setQuoteAmount] = useState<string>(kol.quoteAmount);
  const [clientApproved, setClientApproved] = useState<ClientApproval>(kol.clientApproved);
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>(
    kol.fulfillmentMethod,
  );
  const [fulfillmentDetail, setFulfillmentDetail] = useState<string>(kol.fulfillmentDetail);
  const [productPickedUp, setProductPickedUp] = useState<boolean>(kol.productPickedUp);
  const [promoCode, setPromoCode] = useState<string>(kol.promoCode);
  const [shootingBrief, setShootingBrief] = useState<string>(kol.shootingBrief);
  const [briefCodeSent, setBriefCodeSent] = useState<boolean>(kol.briefCodeSent);
  const [dmTemplateKey, setDmTemplateKey] = useState<DmTemplateKey>(initialTemplate);
  // The preview is seeded on open, then rebuilt whenever the template changes.
  const [dmMessagePreview, setDmMessagePreview] = useState<string>(() =>
    buildDetailTemplate(initialTemplate, {
      firstName: kol.name.split(' ')[0],
      platform: kol.platform,
      client: clientObj.client,
      campaign: clientObj.campaign,
      shootingBrief: kol.shootingBrief,
      promoCode: kol.promoCode,
    }),
  );

  function closeModal(): void {
    dispatch({ type: 'CLOSE_MODAL' });
  }

  /** Rebuilds the preview from the live form values, like the legacy `loadDmTemplate`. */
  function loadDmTemplate(key: DmTemplateKey): void {
    setDmTemplateKey(key);
    setDmMessagePreview(
      buildDetailTemplate(key, {
        firstName: kol.name.split(' ')[0],
        platform: kol.platform,
        client: clientObj.client,
        campaign: clientObj.campaign,
        shootingBrief,
        promoCode,
      }),
    );
  }

  async function copyDmText(): Promise<void> {
    await copyToClipboard(dmMessagePreview);
    dispatch({ type: 'PUSH_TOAST', message: 'DM template copied to clipboard!' });
  }

  function sendViaMetaApi(): void {
    const msg = dmMessagePreview.trim();
    if (!msg) return;

    dispatch({
      type: 'PUSH_TOAST',
      message: `Message dispatched to ${kol.name} via ${kol.dmChannel} API!`,
    });
  }

  function saveKolWorkflow(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();

    dispatch({
      type: 'UPDATE_KOL',
      id: kol.id,
      patch: {
        profileUrl: normalizeUrl(profileUrl),
        step: Number(step) as StepNumber,
        dealType,
        quoteAmount: quoteAmount.trim() || 'TBD',
        clientApproved,
        fulfillmentMethod,
        fulfillmentDetail: fulfillmentDetail.trim(),
        productPickedUp,
        promoCode: promoCode.trim(),
        shootingBrief: shootingBrief.trim(),
        briefCodeSent,
      },
    });
    dispatch({ type: 'CLOSE_MODAL' });
  }

  return (
    <ModalShell
      open
      panelClassName="max-w-2xl max-h-[90vh] flex flex-col shadow-2xl"
    >
      {/* Modal Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center">
            {initials(kol.name)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">{kol.name}</h3>
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-pink-50 text-pink-700">
                {kol.platform}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <a
                href={kol.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline truncate max-w-[260px] sm:max-w-sm inline-flex items-center gap-1"
              >
                <span>{stripProtocol(kol.profileUrl)}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
              <span>•</span>
              <span>
                {clientObj.client} ({clientObj.campaign})
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={closeModal}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Modal Body (Scrollable Form for Steps 3–11) */}
      <form onSubmit={saveKolWorkflow} className="p-6 overflow-y-auto space-y-5">
        {/* Profile URL Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Profile URL</label>
          <input
            type="url"
            required
            placeholder="https://www.instagram.com/username/"
            className="w-full px-3.5 py-2 text-xs font-mono text-slate-700 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-500"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
          />
        </div>

        {/* Step Selector */}
        <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-indigo-900">
            Current Progress Stage (Steps 2 – 11)
          </label>
          <select
            className="w-full px-3.5 py-2.5 text-sm font-medium bg-white border border-indigo-200 rounded-xl focus:outline-none focus:border-indigo-500"
            value={step}
            onChange={(e) => setStep(Number(e.target.value) as StepNumber)}
          >
            {STEP_SELECT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Meta IG DM / FB Messenger Quick Template Box */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
              IG DM / FB Messenger Quick Message
            </span>
            <select
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700"
              value={dmTemplateKey}
              onChange={(e) => loadDmTemplate(e.target.value as DmTemplateKey)}
            >
              {DM_TEMPLATE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-indigo-500"
            value={dmMessagePreview}
            onChange={(e) => setDmMessagePreview(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              Channel: <strong>{kol.dmChannel}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyDmText}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Copy Text
              </button>
              <button
                type="button"
                onClick={sendViaMetaApi}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3 h-3" />
                Send via Meta API
              </button>
            </div>
          </div>
        </div>

        {/* Step 5 & Step 8: Deal Terms & Manual Client Approval */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Step 5: Deal Type & Quotation
            </label>
            <div className="flex gap-2">
              <select
                className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
                value={dealType}
                onChange={(e) => setDealType(e.target.value as DealType)}
              >
                {DEAL_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {DEAL_TYPE_LABELS[option]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="e.g. $1,500 HKD"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Step 8: Client Final Confirmation (Manual)
            </label>
            <select
              className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
              value={clientApproved}
              onChange={(e) => setClientApproved(e.target.value as ClientApproval)}
            >
              {CLIENT_APPROVAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 10: Product Delivery or Store Pick-up */}
        <div className="p-4 rounded-xl border border-purple-100 bg-purple-50/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-purple-600" />
              Step 10: Product Sending / Pick-up Details
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-900 cursor-pointer">
              <input
                type="checkbox"
                className="rounded text-indigo-600"
                checked={productPickedUp}
                onChange={(e) => setProductPickedUp(e.target.checked)}
              />
              <span>Product Received / Picked Up ✓</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Fulfillment Method
              </label>
              <select
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                value={fulfillmentMethod}
                onChange={(e) => setFulfillmentMethod(e.target.value as FulfillmentMethod)}
              >
                <option value="Delivery">Courier Delivery</option>
                <option value="Pickup">Store / Office Pick-up</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Delivery Address or Pick-up Location & Time
              </label>
              <input
                type="text"
                placeholder="e.g. Causeway Bay Flagship Store • Fri 3pm OR SF Express #8821"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                value={fulfillmentDetail}
                onChange={(e) => setFulfillmentDetail(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Step 11: Shooting Brief & Promo Code (After Pick-up) */}
        <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-emerald-600" />
              Step 11: Shooting Brief & Unique Promo Code
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 cursor-pointer">
              <input
                type="checkbox"
                className="rounded text-emerald-600"
                checked={briefCodeSent}
                onChange={(e) => setBriefCodeSent(e.target.checked)}
              />
              <span>Brief & Code Sent to KOL ✓</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Unique Promo Code
              </label>
              <input
                type="text"
                placeholder="e.g. GLOWSARAH15"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl bg-white"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Shooting Brief Link / Key Angles
              </label>
              <input
                type="text"
                placeholder="e.g. Notion Brief v2 • Highlight texture + mention promo code"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                value={shootingBrief}
                onChange={(e) => setShootingBrief(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            Save KOL Progress
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/** KOL workflow inspector modal (Steps 2 – 11). */
export function KolDetailModal(): ReactNode {
  const { state } = useDashboard();

  const kol = state.kolPipeline.find((k) => k.id === state.editingKolId);
  if (!kol) return null;

  return (
    <KolDetailBody key={kol.id} kol={kol} />
  );
}

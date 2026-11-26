import type { StageGroup, StageFilter, StepMeta, StepNumber } from '@/shared/types';

/**
 * The 11-step KOL / KOC workflow, steps 3 -> 11.
 * Ported verbatim from legacy/kol_campaign_management_dashboard.html.
 */
export const STEP_META: Record<StepNumber, StepMeta> = {
  3: {
    label: 'Step 3: 1st Outreach Sent',
    group: 'OUTREACH',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    nextBtn: 'Mark Replied (Step 5)',
  },
  4: {
    label: 'Step 4: Waiting 1st Reply',
    group: 'OUTREACH',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    nextBtn: 'Send Quote Follow-up (Step 5)',
  },
  5: {
    label: 'Step 5: Ask Quote / Barter',
    group: 'OUTREACH',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    nextBtn: 'Add to Campaign List (Step 6)',
  },
  6: {
    label: 'Step 6: In Campaign List',
    group: 'CLIENT_REVIEW',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    nextBtn: 'Mark Sent to Client (Step 7)',
  },
  7: {
    label: 'Step 7: Sent to Client',
    group: 'CLIENT_REVIEW',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    nextBtn: 'Client Confirmed ✓ (Step 8)',
  },
  8: {
    label: 'Step 8: Client Confirmed',
    group: 'CLIENT_REVIEW',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    nextBtn: 'Confirm w/ KOL (Step 9)',
  },
  9: {
    label: 'Step 9: Confirmed w/ KOL',
    group: 'CLIENT_REVIEW',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    nextBtn: 'Set Delivery/Pickup (Step 10)',
  },
  10: {
    label: 'Step 10: Delivery / Pick-up',
    group: 'LOGISTICS',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    nextBtn: 'Mark Picked Up → Brief (Step 11)',
  },
  11: {
    label: 'Step 11: Brief & Promo Code',
    group: 'POST_PICKUP',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    nextBtn: 'Send Brief & Code ✓',
  },
};

export const STAGE_GROUPS: StageGroup[] = [
  'OUTREACH',
  'CLIENT_REVIEW',
  'LOGISTICS',
  'POST_PICKUP',
];

/** Stage filter tabs shown above the pipeline table. */
export const STAGE_TABS: { value: StageFilter; label: string }[] = [
  { value: 'ALL', label: 'All KOLs' },
  { value: 'OUTREACH', label: '1. Outreach & Follow-Up (Steps 2–5)' },
  { value: 'CLIENT_REVIEW', label: '2. Client List & Confirm (Steps 6–9)' },
  { value: 'LOGISTICS', label: '3. Delivery / Pick-up (Step 10)' },
  { value: 'POST_PICKUP', label: '4. Brief & Promo Code (Step 11)' },
];

/** Step selector options inside the KOL workflow inspector modal. */
export const STEP_SELECT_OPTIONS: { value: StepNumber; label: string }[] = [
  { value: 3, label: 'Step 3: 1st Outreach Sent (Campaign Brief)' },
  { value: 4, label: 'Step 4: Waiting for KOL 1st Reply' },
  { value: 5, label: 'Step 5: Follow-up Sent — Asking Quote / Barter' },
  { value: 6, label: 'Step 6: KOL Confirmed — Added to Campaign List' },
  { value: 7, label: 'Step 7: Sent List to Client — Waiting Final Confirm' },
  { value: 8, label: 'Step 8: Client Confirmed ✓' },
  { value: 9, label: 'Step 9: Re-confirmed with KOL / KOC ✓' },
  { value: 10, label: 'Step 10: Fill Delivery / Store Pick-up Info' },
  { value: 11, label: 'Step 11: Product Picked Up — Send Shooting Brief & Promo Code' },
];

/** Starting-step options inside the "Add KOL / KOC" modal. */
export const STARTING_STEP_OPTIONS: { value: StepNumber; label: string }[] = [
  { value: 3, label: 'Step 3: 1st Outreach Sent' },
  { value: 4, label: 'Step 4: Waiting 1st Reply' },
  { value: 5, label: 'Step 5: Asking Quote/Barter' },
];

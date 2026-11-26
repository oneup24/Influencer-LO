import { nextClientId, nextKolId } from '@/domain/ids';
import { resolveDropQuote } from '@/domain/selectors';
import { STEP_META } from '@/domain/step-meta';
import { buildDrawerTemplate, isPlaceholderQuote, type DmTemplateKey } from '@/domain/templates';
import { igDiscoveryPool } from '@/data/seed';
import type {
  ClientCampaign,
  DealType,
  Kol,
  ModalId,
  Platform,
  StageFilter,
  StepNumber,
  Toast,
} from '@/shared/types';

export interface DashboardState {
  /** Client briefs. Index 0 is the synthetic `'ALL'` entry. */
  clientCampaigns: ClientCampaign[];
  /** The 11-step KOL / KOC pipeline. */
  kolPipeline: Kol[];
  selectedClientId: string;
  selectedStageFilter: StageFilter;
  selectedPlatformFilter: Platform | 'ALL';
  searchQuery: string;
  /** Ids of the IG KOCs ticked in the discovery modal. */
  selectedDiscoveryIds: string[];
  /** Recipients queued in the live DM drawer. */
  dmQueueKolIds: string[];
  activeDmKolId: string | null;
  /** Live DM drawer composer + Step 6 drop-in controls. */
  dmComposer: string;
  dmDealType: DealType;
  dmQuote: string;
  openModalId: ModalId | null;
  /** KOL currently open in the workflow inspector modal. */
  editingKolId: string | null;
  toasts: Toast[];
}

export interface NewKolInput {
  clientId: string;
  name: string;
  profileUrl: string;
  platform: Platform;
  step: StepNumber;
}

export type DashboardAction =
  | { type: 'SELECT_CLIENT'; clientId: string }
  | { type: 'SET_STAGE_FILTER'; stage: StageFilter }
  | { type: 'SET_PLATFORM_FILTER'; platform: Platform | 'ALL' }
  | { type: 'SET_SEARCH'; query: string }
  | { type: 'OPEN_MODAL'; modalId: ModalId; kolId?: string }
  | { type: 'CLOSE_MODAL' }
  | { type: 'ADD_KOL'; payload: NewKolInput }
  | { type: 'UPDATE_KOL'; id: string; patch: Partial<Kol> }
  | { type: 'ADVANCE_KOL_STEP'; id: string }
  | { type: 'CREATE_CLIENT'; clientName: string; campaignTitle: string }
  | { type: 'TOGGLE_DISCOVERY_SELECT'; discoveryId: string }
  | { type: 'CLEAR_DISCOVERY_SELECTION' }
  | { type: 'START_DISCOVERY_DM'; discoveryIds: string[]; clientId: string; clearSelection?: boolean }
  | { type: 'OPEN_DM_DRAWER'; kolIds: string[] }
  | { type: 'CLOSE_DM_DRAWER' }
  | { type: 'SWITCH_DM_RECIPIENT'; kolId: string }
  | { type: 'SET_DM_COMPOSER'; text: string }
  | { type: 'SET_DM_DEAL_TYPE'; dealType: DealType }
  | { type: 'SET_DM_QUOTE'; quote: string }
  | { type: 'APPLY_DM_TEMPLATE'; templateKey: DmTemplateKey }
  | { type: 'SEND_DM_MESSAGE' }
  | { type: 'SIMULATE_KOL_REPLY' }
  | { type: 'CONFIRM_KOC_INTO_CAMPAIGN'; clientId: string }
  | { type: 'PUSH_TOAST'; message: string }
  | { type: 'DISMISS_TOAST'; id: string };

let toastSeq = 0;

function nextToastId(): string {
  toastSeq += 1;
  return `toast-${toastSeq}`;
}

function withToast(state: DashboardState, message: string): DashboardState {
  return { ...state, toasts: [...state.toasts, { id: nextToastId(), message }] };
}

function replaceKol(pipeline: Kol[], kol: Kol): Kol[] {
  const index = pipeline.findIndex((k) => k.id === kol.id);
  if (index === -1) return pipeline;
  const next = [...pipeline];
  next[index] = kol;
  return next;
}

function drawerContext(state: DashboardState, kol: Kol) {
  const clientObj = state.clientCampaigns.find((c) => c.id === kol.clientId) ?? {
    client: 'Brand',
    campaign: 'Campaign',
  };

  return {
    firstName: kol.name.split(' ')[0],
    client: clientObj.client,
    campaign: clientObj.campaign,
    promoCode: kol.promoCode,
  };
}

/** Seeds the `messages` array for a KOL the first time it enters the DM drawer. */
function withMessageHistory(pipeline: Kol[], kolIds: string[]): Kol[] {
  return pipeline.map((kol) => {
    if (!kolIds.includes(kol.id)) return kol;
    if (Array.isArray(kol.messages)) return kol;
    return {
      ...kol,
      messages: kol.lastDmNote
        ? [{ sender: 'system' as const, text: kol.lastDmNote, time: 'Earlier' }]
        : [],
    };
  });
}

export function dashboardReducer(
  state: DashboardState,
  action: DashboardAction,
): DashboardState {
  switch (action.type) {
    case 'SELECT_CLIENT':
      return { ...state, selectedClientId: action.clientId };

    case 'SET_STAGE_FILTER':
      return { ...state, selectedStageFilter: action.stage };

    case 'SET_PLATFORM_FILTER':
      return { ...state, selectedPlatformFilter: action.platform };

    case 'SET_SEARCH':
      return { ...state, searchQuery: action.query };

    case 'OPEN_MODAL':
      return { ...state, openModalId: action.modalId, editingKolId: action.kolId ?? null };

    case 'CLOSE_MODAL':
      return { ...state, openModalId: null, editingKolId: null };

    case 'ADD_KOL': {
      const { clientId, name, profileUrl, platform, step } = action.payload;

      const kol: Kol = {
        id: nextKolId(state.kolPipeline),
        clientId,
        name,
        profileUrl,
        platform,
        dmChannel: platform === 'Facebook' ? 'FB Messenger' : 'IG DM',
        lastDmNote: 'Added from discovery — Ready for outreach',
        step,
        dealType: 'Paid',
        quoteAmount: 'Pending Quote',
        clientApproved: 'pending',
        fulfillmentMethod: 'Delivery',
        fulfillmentDetail: '',
        productPickedUp: false,
        promoCode: '',
        shootingBrief: '',
        briefCodeSent: false,
        messages: [],
      };

      return withToast(
        { ...state, kolPipeline: [kol, ...state.kolPipeline] },
        `Added ${name} to your campaign pipeline!`,
      );
    }

    case 'UPDATE_KOL': {
      const current = state.kolPipeline.find((k) => k.id === action.id);
      if (!current) return state;

      const merged: Kol = { ...current, ...action.patch };

      // Auto-sync logical step transitions if the checkboxes were ticked.
      if (merged.clientApproved === 'approved' && merged.step < 8) merged.step = 8;
      if (merged.productPickedUp && merged.step === 10) merged.step = 11;

      return withToast(
        { ...state, kolPipeline: replaceKol(state.kolPipeline, merged) },
        `Saved progress for ${merged.name}`,
      );
    }

    case 'ADVANCE_KOL_STEP': {
      const current = state.kolPipeline.find((k) => k.id === action.id);
      if (!current) return state;

      const kol: Kol = { ...current };
      let message: string;

      if (kol.step < 11) {
        kol.step = (kol.step + 1) as StepNumber;
        if (kol.step === 7) kol.clientApproved = 'sent';
        if (kol.step === 8) kol.clientApproved = 'approved';
        if (kol.step === 11) kol.productPickedUp = true;
        message = `${kol.name} moved to ${STEP_META[kol.step].label}`;
      } else {
        kol.briefCodeSent = true;
        message = `Shooting brief & promo code marked SENT to ${kol.name}!`;
      }

      return withToast(
        { ...state, kolPipeline: replaceKol(state.kolPipeline, kol) },
        message,
      );
    }

    case 'CREATE_CLIENT': {
      const client: ClientCampaign = {
        id: nextClientId(state.clientCampaigns),
        client: action.clientName,
        campaign: action.campaignTitle,
        color: 'bg-indigo-100 text-indigo-700',
      };

      return withToast(
        {
          ...state,
          clientCampaigns: [...state.clientCampaigns, client],
          selectedClientId: client.id,
        },
        `New client brief "${action.clientName} — ${action.campaignTitle}" created!`,
      );
    }

    case 'TOGGLE_DISCOVERY_SELECT': {
      const has = state.selectedDiscoveryIds.includes(action.discoveryId);

      return {
        ...state,
        selectedDiscoveryIds: has
          ? state.selectedDiscoveryIds.filter((id) => id !== action.discoveryId)
          : [...state.selectedDiscoveryIds, action.discoveryId],
      };
    }

    case 'CLEAR_DISCOVERY_SELECTION':
      return { ...state, selectedDiscoveryIds: [] };

    case 'START_DISCOVERY_DM': {
      const createdIds: string[] = [];
      let pipeline = state.kolPipeline;

      for (const discId of action.discoveryIds) {
        const disc = igDiscoveryPool.find((d) => d.id === discId);
        if (!disc) continue;

        let existing = pipeline.find(
          (k) =>
            k.profileUrl.toLowerCase() === disc.profileUrl.toLowerCase() &&
            k.clientId === action.clientId,
        );

        if (!existing) {
          const kol: Kol = {
            id: nextKolId(pipeline),
            clientId: action.clientId,
            name: disc.name,
            profileUrl: disc.profileUrl,
            platform: 'Instagram',
            dmChannel: 'IG DM',
            lastDmNote: `Filtered IG KOC (${disc.followersLabel} • ${disc.niche}) — Ready for Step 3 DM`,
            step: 3,
            dealType: 'Paid + Barter',
            quoteAmount: 'Pending Quote',
            clientApproved: 'pending',
            fulfillmentMethod: 'Delivery',
            fulfillmentDetail: '',
            productPickedUp: false,
            promoCode: '',
            shootingBrief: '',
            briefCodeSent: false,
            apiWindowOpen: disc.hasRepliedBefore,
            messages: [],
          };
          existing = kol;
          pipeline = [kol, ...pipeline];
        }

        createdIds.push(existing.id);
      }

      if (createdIds.length === 0) return state;

      const withHistory = withMessageHistory(pipeline, createdIds);
      const active = withHistory.find((k) => k.id === createdIds[0]);
      if (!active) return state;

      return {
        ...state,
        kolPipeline: withHistory,
        selectedDiscoveryIds: action.clearSelection ? [] : state.selectedDiscoveryIds,
        dmQueueKolIds: createdIds,
        activeDmKolId: active.id,
        dmDealType: active.dealType || 'Paid',
        dmQuote: isPlaceholderQuote(active.quoteAmount) ? '' : active.quoteAmount,
        dmComposer: buildDrawerTemplate('step3', drawerContext(state, active)),
        openModalId: null,
      };
    }

    case 'OPEN_DM_DRAWER': {
      const kolIds = action.kolIds.filter((id) =>
        state.kolPipeline.some((k) => k.id === id),
      );
      if (kolIds.length === 0) return state;

      const pipeline = withMessageHistory(state.kolPipeline, kolIds);
      const active = pipeline.find((k) => k.id === kolIds[0]);
      if (!active) return state;

      return {
        ...state,
        kolPipeline: pipeline,
        dmQueueKolIds: kolIds,
        activeDmKolId: active.id,
        dmDealType: active.dealType || 'Paid',
        dmQuote: isPlaceholderQuote(active.quoteAmount) ? '' : active.quoteAmount,
        dmComposer: buildDrawerTemplate('step3', drawerContext(state, active)),
        openModalId: null,
      };
    }

    case 'CLOSE_DM_DRAWER':
      return { ...state, dmQueueKolIds: [], activeDmKolId: null };

    case 'SWITCH_DM_RECIPIENT': {
      const active = state.kolPipeline.find((k) => k.id === action.kolId);
      if (!active) return state;

      return {
        ...state,
        activeDmKolId: active.id,
        dmDealType: active.dealType || 'Paid',
        dmQuote: isPlaceholderQuote(active.quoteAmount) ? '' : active.quoteAmount,
        dmComposer: buildDrawerTemplate('step3', drawerContext(state, active)),
      };
    }

    case 'SET_DM_COMPOSER':
      return { ...state, dmComposer: action.text };

    case 'SET_DM_DEAL_TYPE':
      return { ...state, dmDealType: action.dealType };

    case 'SET_DM_QUOTE':
      return { ...state, dmQuote: action.quote };

    case 'APPLY_DM_TEMPLATE': {
      const active = state.kolPipeline.find((k) => k.id === state.activeDmKolId);
      if (!active) return state;

      return {
        ...state,
        dmComposer: buildDrawerTemplate(action.templateKey, drawerContext(state, active)),
      };
    }

    case 'SEND_DM_MESSAGE': {
      const text = state.dmComposer.trim();
      const active = state.kolPipeline.find((k) => k.id === state.activeDmKolId);
      if (!active || !text) return state;

      const kol: Kol = {
        ...active,
        messages: [...(active.messages ?? []), { sender: 'me', text, time: 'Just now' }],
        lastDmNote: `You sent DM: "${text.slice(0, 48)}..."`,
      };

      // Sending the Step 3 outreach automatically moves the KOL to Step 4.
      if (kol.step === 3) kol.step = 4;

      return withToast(
        { ...state, kolPipeline: replaceKol(state.kolPipeline, kol), dmComposer: '' },
        `IG DM sent to ${kol.name} & updated to ${STEP_META[kol.step].label}`,
      );
    }

    case 'SIMULATE_KOL_REPLY': {
      const active = state.kolPipeline.find((k) => k.id === state.activeDmKolId);
      if (!active) return state;

      const isFollowUpReply = active.step >= 5;
      const replyText = isFollowUpReply
        ? 'Yes, count me in! My rate is $1,500 HKD for 1 IG Reel + 2 Stories. Ready to join the campaign!'
        : 'Hi! Thanks for reaching out 😊 Yes, I am interested! Please share the campaign details and deliverables.';

      const kol: Kol = {
        ...active,
        messages: [...(active.messages ?? []), { sender: 'kol', text: replyText, time: 'Just now' }],
        step: 5,
        lastDmNote: isFollowUpReply
          ? 'KOC agreed in DM ($1,500 HKD)! Ready to drop into Step 6 campaign list'
          : 'Replied on IG DM! Ready for Step 5 quote/barter follow-up',
      };

      return withToast(
        {
          ...state,
          kolPipeline: replaceKol(state.kolPipeline, kol),
          dmQuote: isFollowUpReply && !state.dmQuote ? '$1,500 HKD' : state.dmQuote,
        },
        isFollowUpReply
          ? `${kol.name} agreed! Click "Confirm & Drop into Campaign List" above.`
          : `${kol.name} replied! Moved to Step 5 (Ask Quote / Barter).`,
      );
    }

    case 'CONFIRM_KOC_INTO_CAMPAIGN': {
      const active = state.kolPipeline.find((k) => k.id === state.activeDmKolId);
      if (!active) return state;

      const destClientId = action.clientId;
      const dealType = state.dmDealType;
      const finalQuote = resolveDropQuote(state.dmQuote, dealType);

      const destCampaign = state.clientCampaigns.find((c) => c.id === destClientId) ?? {
        client: 'Client',
        campaign: 'Campaign',
      };

      const kol: Kol = {
        ...active,
        clientId: destClientId,
        dealType,
        quoteAmount: finalQuote,
        messages: [
          ...(active.messages ?? []),
          {
            sender: 'system',
            text: `✓ Dropped into ${destCampaign.client} (${destCampaign.campaign}) • Step 6 (${dealType}: ${finalQuote})`,
            time: 'Just now',
          },
        ],
        lastDmNote: `Confirmed in DM → Added to ${destCampaign.client} list (${dealType}: ${finalQuote})`,
      };

      if (kol.step < 6) kol.step = 6;

      return withToast(
        { ...state, kolPipeline: replaceKol(state.kolPipeline, kol) },
        `Dropped ${kol.name} into ${destCampaign.client} — ${destCampaign.campaign} (Step 6)!`,
      );
    }

    case 'PUSH_TOAST':
      return withToast(state, action.message);

    case 'DISMISS_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };

    default:
      return state;
  }
}

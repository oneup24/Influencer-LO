/**
 * Shared domain types.
 *
 * This module is isomorphic: it is imported by both the Next.js server side
 * (route handlers, channel adapters) and the browser side (React components),
 * so it must never import runtime-specific modules.
 */

/* ------------------------------------------------------------------ */
/* Channels                                                            */
/* ------------------------------------------------------------------ */

export type Platform = 'Instagram' | 'Facebook' | 'TikTok' | 'YouTube';

export type DmChannel = 'IG DM' | 'FB Messenger';

export const ALL_PLATFORMS: Platform[] = ['Instagram', 'Facebook', 'TikTok', 'YouTube'];

/* ------------------------------------------------------------------ */
/* 11-step workflow                                                    */
/* ------------------------------------------------------------------ */

export type StepNumber = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type StageGroup = 'OUTREACH' | 'CLIENT_REVIEW' | 'LOGISTICS' | 'POST_PICKUP';

export type StageFilter = StageGroup | 'ALL';

export type DealType = 'Paid' | 'Barter' | 'Paid + Barter';

export type ClientApproval = 'pending' | 'sent' | 'approved' | 'rejected';

export type FulfillmentMethod = 'Delivery' | 'Pickup';

export interface StepMeta {
  label: string;
  group: StageGroup;
  badge: string;
  nextBtn: string;
}

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

export interface ClientCampaign {
  id: string;
  client: string;
  campaign: string;
  color: string;
}

export type MessageSender = 'me' | 'kol' | 'system';

export interface DirectMessage {
  sender: MessageSender;
  text: string;
  time: string;
}

export interface Kol {
  id: string;
  clientId: string;
  name: string;
  profileUrl: string;
  platform: Platform;
  dmChannel: DmChannel;
  lastDmNote: string;
  step: StepNumber;
  dealType: DealType;
  quoteAmount: string;
  clientApproved: ClientApproval;
  fulfillmentMethod: FulfillmentMethod;
  fulfillmentDetail: string;
  productPickedUp: boolean;
  promoCode: string;
  shootingBrief: string;
  briefCodeSent: boolean;
  /**
   * Direct message history.
   *
   * Optional on purpose: the legacy seed records had no `messages` field, and
   * the DM drawer used that absence to seed the chat from `lastDmNote` the
   * first time a creator was opened there. Newly created creators always get
   * an explicit empty array.
   */
  messages?: DirectMessage[];
  /** Meta 24-hour messaging window state (used by the channel adapter layer). */
  apiWindowOpen?: boolean;
}

export type FollowerTier = 'NANO' | 'MICRO' | 'MID';

export interface DiscoveryKoc {
  id: string;
  name: string;
  profileUrl: string;
  niche: string;
  followers: number;
  followersLabel: string;
  tier: FollowerTier;
  engagementRate: number;
  bio: string;
  hasRepliedBefore: boolean;
}

/* ------------------------------------------------------------------ */
/* UI state shared between components                                  */
/* ------------------------------------------------------------------ */

export type ModalId = 'kolDetail' | 'addKol' | 'newBrief' | 'metaApi' | 'discoverIg';

export interface Toast {
  id: string;
  message: string;
}

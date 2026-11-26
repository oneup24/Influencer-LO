import type { ClientCampaign, DealType, Platform } from '@/shared/types';

export type DmTemplateKey = 'step3' | 'step5' | 'step9' | 'step11';

/** Template options shown in the KOL workflow inspector modal. */
export const DM_TEMPLATE_OPTIONS: { value: DmTemplateKey; label: string }[] = [
  { value: 'step3', label: 'Template: Step 3 (1st Outreach Brief)' },
  { value: 'step5', label: 'Template: Step 5 (Follow-up Quote/Barter)' },
  { value: 'step9', label: 'Template: Step 9 (Client Confirmed + Ask Pickup/Delivery)' },
  { value: 'step11', label: 'Template: Step 11 (Shooting Brief + Promo Code)' },
];

export interface DetailTemplateContext {
  /** First name of the KOL / KOC. */
  firstName: string;
  /** Platform label, used by the Step 3 template. */
  platform: string;
  client: string;
  campaign: string;
  shootingBrief: string;
  promoCode: string;
}

/**
 * Templates used by the "IG DM / FB Messenger Quick Message" box inside the
 * KOL workflow inspector modal.
 */
export function buildDetailTemplate(key: DmTemplateKey, ctx: DetailTemplateContext): string {
  const { firstName, platform, client, campaign, shootingBrief, promoCode } = ctx;

  switch (key) {
    case 'step3':
      return `Hi ${firstName}! We love your ${platform || 'content'} style and would love to invite you to ${client}'s "${campaign}" campaign. Are you open to collaboration? Happy to share the brief!`;
    case 'step5':
      return `Thanks for replying ${firstName}! Here are the campaign details for ${client}. Could you share your rate / quotation or let us know if you're open to a barter collaboration?`;
    case 'step9':
      return `Great news ${firstName} — ${client} has confirmed you for the campaign! 🎉 Would you prefer courier delivery (please share address & phone) or store pick-up?`;
    case 'step11':
      return `Hi ${firstName}! Now that you've received the product, here is your shooting brief: [${shootingBrief || 'Brief Link'}] and your personal promo code: ${promoCode || 'CODE15'}. Let us know once draft is ready!`;
  }
}

export interface DrawerTemplateContext {
  firstName: string;
  client: string;
  campaign: string;
  promoCode: string;
}

/**
 * Templates used by the quick-template buttons in the live IG DM drawer.
 */
export function buildDrawerTemplate(key: DmTemplateKey, ctx: DrawerTemplateContext): string {
  const { firstName, client, campaign, promoCode } = ctx;

  switch (key) {
    case 'step3':
      return `Hi ${firstName}! We love your Instagram content and would love to invite you to ${client}'s "${campaign}" campaign. Are you interested? Happy to share the brief!`;
    case 'step5':
      return `Thanks for replying ${firstName}! Could you share your rate / quotation or let us know if you're open to a barter collaboration for ${client}?`;
    case 'step9':
      return `Hi ${firstName}! ${client} has confirmed you for the campaign 🎉 Would you prefer courier delivery (please share address & contact) or store pick-up?`;
    case 'step11':
      return `Hi ${firstName}! Here is your shooting brief and your unique promo code (${promoCode || 'CODE15'}). Let us know once your draft is ready!`;
  }
}

/**
 * Quote strings that mean "no quote yet" and should be shown as an empty
 * input rather than as literal placeholder text.
 */
export const PLACEHOLDER_QUOTES = ['Pending Quote', 'Waiting Reply'];

export function isPlaceholderQuote(quote: string | undefined | null): boolean {
  return !quote || PLACEHOLDER_QUOTES.includes(quote);
}

/**
 * Channel select options for the pipeline table filter.
 */
export const PLATFORM_FILTER_OPTIONS: { value: Platform | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All Platforms' },
  { value: 'Instagram', label: 'Instagram (IG) Only' },
  { value: 'Facebook', label: 'Facebook (FB) Only' },
  { value: 'TikTok', label: 'TikTok Only' },
  { value: 'YouTube', label: 'YouTube Only' },
];

/** Deal type options shared by the workflow modal and the DM drawer. */
export const DEAL_TYPE_OPTIONS: DealType[] = ['Paid', 'Barter', 'Paid + Barter'];

/** Client approval options shown in the workflow inspector modal. */
export const CLIENT_APPROVAL_OPTIONS: { value: string; label: string }[] = [
  { value: 'pending', label: 'Not Yet Sent / Pending Client' },
  { value: 'sent', label: 'Sent to Client (Step 7)' },
  { value: 'approved', label: 'Client Confirmed ✓ (Step 8)' },
  { value: 'rejected', label: 'Client Declined' },
];

/** Helper for the client brief switcher pills. */
export function clientDisplayName(client: ClientCampaign): string {
  return client.id === 'ALL' ? client.client : `${client.client} • ${client.campaign}`;
}

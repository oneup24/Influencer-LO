/**
 * Seed data for the in-memory repository.
 *
 * Values are copied verbatim from the legacy single-file app
 * (`legacy/kol_campaign_management_dashboard.html`) so the rebuilt UI shows
 * the exact same pipeline. The only addition is `apiWindowOpen`, which the
 * shared domain types allow but the legacy objects did not have.
 *
 * `messages` is deliberately left off the seed records: the legacy drawer
 * seeded the chat from `lastDmNote` when a record had no `messages` array,
 * so an explicit empty array here would change that behaviour.
 */

import type { ClientCampaign, DiscoveryKoc, Kol } from '@/shared/types';

/* ------------------------------------------------------------------ */
/* Client briefs (Step 1)                                              */
/* ------------------------------------------------------------------ */

export const clientCampaigns: ClientCampaign[] = [
  { id: 'ALL', client: 'All Clients', campaign: 'All Active Campaigns', color: 'bg-slate-900 text-white' },
  { id: 'CL-1', client: 'GlowLab Skincare', campaign: 'Hydra-Barrier Serum Drop', color: 'bg-pink-100 text-pink-700' },
  { id: 'CL-2', client: 'Harbour Bistro F&B', campaign: 'Weekend Tasting Menu', color: 'bg-amber-100 text-amber-700' },
  { id: 'CL-3', client: 'VoltFit Studio', campaign: 'New Year Pilates Pass', color: 'bg-sky-100 text-sky-700' }
];

/* ------------------------------------------------------------------ */
/* KOL / KOC pipeline (Steps 2–11)                                    */
/* ------------------------------------------------------------------ */

export const kolPipeline: Kol[] = [
  {
    id: 'KOL-01',
    clientId: 'CL-1',
    name: 'Sarah Wong',
    profileUrl: 'https://www.instagram.com/sarah.glowdaily/',
    platform: 'Instagram',
    dmChannel: 'IG DM',
    lastDmNote: 'Replied 1h ago: "Interested! Can you share rate details?"',
    step: 5, // Step 5: Send follow up & ask quote/barter
    dealType: 'Paid + Barter',
    quoteAmount: 'Pending Quote',
    clientApproved: 'pending',
    fulfillmentMethod: 'Delivery',
    fulfillmentDetail: '',
    productPickedUp: false,
    promoCode: '',
    shootingBrief: '',
    briefCodeSent: false,
    apiWindowOpen: false
  },
  {
    id: 'KOL-02',
    clientId: 'CL-1',
    name: 'Mimi Chan',
    profileUrl: 'https://www.instagram.com/mimi_beautyhk/',
    platform: 'Instagram',
    dmChannel: 'IG DM',
    lastDmNote: 'Confirmed $1,800 HKD for 1 IG Reel + 2 Stories',
    step: 7, // Step 7: Sent list to client to final confirm
    dealType: 'Paid',
    quoteAmount: '$1,800 HKD',
    clientApproved: 'sent',
    fulfillmentMethod: 'Pickup',
    fulfillmentDetail: '',
    productPickedUp: false,
    promoCode: '',
    shootingBrief: '',
    briefCodeSent: false,
    apiWindowOpen: false
  },
  {
    id: 'KOL-03',
    clientId: 'CL-2',
    name: 'Kevin Foodie',
    profileUrl: 'https://www.facebook.com/kevineatshk',
    platform: 'Facebook',
    dmChannel: 'FB Messenger',
    lastDmNote: 'Client confirmed ✓ — Needs restaurant booking / voucher pick-up info',
    step: 10, // Step 10: Fill in sending product or pick-up info
    dealType: 'Barter',
    quoteAmount: 'Barter ($800 Dinner)',
    clientApproved: 'approved',
    fulfillmentMethod: 'Pickup',
    fulfillmentDetail: 'Tsim Sha Tsui Harbour Branch • Need date confirm',
    productPickedUp: false,
    promoCode: '',
    shootingBrief: '',
    briefCodeSent: false,
    apiWindowOpen: false
  },
  {
    id: 'KOL-04',
    clientId: 'CL-1',
    name: 'Chloe Lam',
    profileUrl: 'https://www.tiktok.com/@chloelam.style',
    platform: 'TikTok',
    dmChannel: 'IG DM',
    lastDmNote: 'Picked up serum set at Central showroom today!',
    step: 11, // Step 11: Send shooting brief & promo code after pick up
    dealType: 'Paid',
    quoteAmount: '$2,200 HKD',
    clientApproved: 'approved',
    fulfillmentMethod: 'Pickup',
    fulfillmentDetail: 'Central Showroom • Picked up ✓',
    productPickedUp: true,
    promoCode: 'GLOWCHLOE15',
    shootingBrief: 'Notion Brief #04 — 30s morning routine hook',
    briefCodeSent: false,
    apiWindowOpen: false
  },
  {
    id: 'KOL-05',
    clientId: 'CL-3',
    name: 'Toby Fitness',
    profileUrl: 'https://www.youtube.com/@tobymoves',
    platform: 'YouTube',
    dmChannel: 'IG DM',
    lastDmNote: '1st outreach campaign brief sent yesterday',
    step: 4, // Step 4: Wait for 1st reply
    dealType: 'Paid',
    quoteAmount: 'Waiting Reply',
    clientApproved: 'pending',
    fulfillmentMethod: 'Delivery',
    fulfillmentDetail: '',
    productPickedUp: false,
    promoCode: '',
    shootingBrief: '',
    briefCodeSent: false,
    apiWindowOpen: false
  },
  {
    id: 'KOL-06',
    clientId: 'CL-2',
    name: 'Joey Bites',
    profileUrl: 'https://www.instagram.com/joeybites_hk/',
    platform: 'Instagram',
    dmChannel: 'IG DM',
    lastDmNote: 'Added to shortlist — Ready to send to Harbour Bistro client',
    step: 6, // Step 6: Confirmed, put into campaign list
    dealType: 'Barter',
    quoteAmount: 'Barter Meal',
    clientApproved: 'pending',
    fulfillmentMethod: 'Pickup',
    fulfillmentDetail: '',
    productPickedUp: false,
    promoCode: '',
    shootingBrief: '',
    briefCodeSent: false,
    apiWindowOpen: false
  }
];

/* ------------------------------------------------------------------ */
/* Curated IG KOC discovery pool (Step 2 search & filter)              */
/* ------------------------------------------------------------------ */

export const igDiscoveryPool: DiscoveryKoc[] = [
  {
    id: 'IG-DISC-1',
    name: 'Bella Tsang',
    profileUrl: 'https://www.instagram.com/bella.skindays/',
    niche: 'Skincare & Beauty',
    followers: 8400,
    followersLabel: '8.4K',
    tier: 'NANO',
    engagementRate: 6.2,
    bio: 'HK sensitive skin diary • Honest texture reviews & empty bottles',
    hasRepliedBefore: false
  },
  {
    id: 'IG-DISC-2',
    name: 'Audrey Leung',
    profileUrl: 'https://www.instagram.com/audrey.cafehop/',
    niche: 'Food & Cafe',
    followers: 14200,
    followersLabel: '14.2K',
    tier: 'MICRO',
    engagementRate: 5.1,
    bio: 'Hong Kong specialty coffee, brunch spots & hidden bistros',
    hasRepliedBefore: true
  },
  {
    id: 'IG-DISC-3',
    name: 'Hazel Kwok',
    profileUrl: 'https://www.instagram.com/hazel.pilateshk/',
    niche: 'Fitness & Wellness',
    followers: 6900,
    followersLabel: '6.9K',
    tier: 'NANO',
    engagementRate: 7.4,
    bio: 'Reformer Pilates instructor in Central • Wellness & activewear',
    hasRepliedBefore: false
  },
  {
    id: 'IG-DISC-4',
    name: 'Vivian Ho',
    profileUrl: 'https://www.instagram.com/vivianho.lookbook/',
    niche: 'Fashion & Lifestyle',
    followers: 28500,
    followersLabel: '28.5K',
    tier: 'MICRO',
    engagementRate: 4.3,
    bio: 'Minimalist daily outfits • Reels creator based in HK',
    hasRepliedBefore: true
  },
  {
    id: 'IG-DISC-5',
    name: 'Celine Yip',
    profileUrl: 'https://www.instagram.com/celine.glowlab/',
    niche: 'Skincare & Beauty',
    followers: 54000,
    followersLabel: '54.0K',
    tier: 'MID',
    engagementRate: 3.8,
    bio: 'Beauty editor & skincare ingredient nerd • Collaborations via DM',
    hasRepliedBefore: false
  },
  {
    id: 'IG-DISC-6',
    name: 'Marcus Tam',
    profileUrl: 'https://www.instagram.com/marcus.biteshk/',
    niche: 'Food & Cafe',
    followers: 9100,
    followersLabel: '9.1K',
    tier: 'NANO',
    engagementRate: 5.8,
    bio: 'Kowloon & HK Island food explorer • High-save Reel reviews',
    hasRepliedBefore: false
  }
];

import { STEP_META } from '@/domain/step-meta';
import type { ClientCampaign, Kol, Platform, StageFilter } from '@/shared/types';

export interface StageCounts {
  outreach: number;
  clientReview: number;
  logistics: number;
  briefCode: number;
}

/**
 * KOLs belonging to the currently selected client brief.
 * `'ALL'` means every client.
 */
export function selectClientScopedKols(kols: Kol[], clientId: string): Kol[] {
  return clientId === 'ALL' ? kols : kols.filter((k) => k.clientId === clientId);
}

/**
 * Counts for the four KPI stage cards.
 * Always computed against the client-scoped list, never against the
 * stage/platform/search filtered list, so the KPI totals stay stable while
 * the user narrows the table.
 */
export function selectStageCounts(kols: Kol[]): StageCounts {
  return {
    outreach: kols.filter((k) => STEP_META[k.step]?.group === 'OUTREACH').length,
    clientReview: kols.filter((k) => STEP_META[k.step]?.group === 'CLIENT_REVIEW').length,
    logistics: kols.filter((k) => STEP_META[k.step]?.group === 'LOGISTICS').length,
    briefCode: kols.filter((k) => STEP_META[k.step]?.group === 'POST_PICKUP').length,
  };
}

export interface PipelineFilterInput {
  stage: StageFilter;
  platform: Platform | 'ALL';
  search: string;
  clients: ClientCampaign[];
}

/**
 * Applies the stage tab, the platform (Channel) dropdown and the global
 * search box to the client-scoped KOL list.
 *
 * NOTE: the legacy single-file app shipped a duplicated `renderPipelineTable`
 * where the second copy silently dropped the platform filter. This is the
 * single, correct implementation.
 */
export function filterPipeline(kols: Kol[], input: PipelineFilterInput): Kol[] {
  const searchQuery = input.search.toLowerCase().trim();

  return kols.filter((kol) => {
    const matchesStage = input.stage === 'ALL' || STEP_META[kol.step]?.group === input.stage;
    const matchesPlatform = input.platform === 'ALL' || kol.platform === input.platform;

    const clientObj = input.clients.find((c) => c.id === kol.clientId);
    const clientText = clientObj ? `${clientObj.client} ${clientObj.campaign}`.toLowerCase() : '';

    const matchesSearch =
      !searchQuery ||
      kol.name.toLowerCase().includes(searchQuery) ||
      kol.profileUrl.toLowerCase().includes(searchQuery) ||
      kol.platform.toLowerCase().includes(searchQuery) ||
      (kol.promoCode || '').toLowerCase().includes(searchQuery) ||
      clientText.includes(searchQuery);

    return matchesStage && matchesPlatform && matchesSearch;
  });
}

/**
 * Step 6 "drop into campaign" quote fallback rules.
 */
export function resolveDropQuote(quoteInput: string, dealType: string): string {
  const trimmed = quoteInput.trim();
  if (trimmed) return trimmed;
  return dealType === 'Barter' ? 'Barter Deal' : 'Agreed (TBD)';
}

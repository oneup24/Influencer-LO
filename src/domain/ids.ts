import type { ClientCampaign, Kol } from '@/shared/types';

/**
 * Highest numeric suffix found for ids starting with `prefix`.
 *
 * The legacy app generated ids with `'KOL-' + (10 + kolPipeline.length + 1)`
 * which can collide once records are added and removed. Deriving the next id
 * from the highest existing suffix makes ids unique by construction.
 */
function maxNumericSuffix(ids: string[], prefix: string): number {
  return ids.reduce((max, id) => {
    if (!id.startsWith(prefix)) return max;
    const n = parseInt(id.slice(prefix.length), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
}

export function nextKolId(existing: Kol[]): string {
  return `KOL-${maxNumericSuffix(existing.map((k) => k.id), 'KOL-') + 1}`;
}

export function nextClientId(existing: ClientCampaign[]): string {
  return `CL-${maxNumericSuffix(existing.map((c) => c.id), 'CL-') + 1}`;
}

import { metaAdapter } from './meta';
import { tiktokAdapter } from './tiktok';
import { youtubeAdapter } from './youtube';
import type { ChannelAdapter, ChannelStatus } from './types';

/**
 * Adapter registry.
 *
 * Adding a platform means adding one adapter file and one entry here — the UI
 * and the API routes only ever talk to this list.
 */

const ADAPTERS: ChannelAdapter[] = [metaAdapter, tiktokAdapter, youtubeAdapter];

/** Every registered adapter, in display order. */
export function listAdapters(): ChannelAdapter[] {
  return [...ADAPTERS];
}

/** Look up one adapter by its key. */
export function getAdapter(key: string): ChannelAdapter | undefined {
  return ADAPTERS.find((adapter) => adapter.key === key);
}

/** Connection status of every adapter — safe to expose to the UI. */
export function getAllStatuses(): ChannelStatus[] {
  return ADAPTERS.map((adapter) => adapter.getStatus());
}

/** Whether a channel key maps to a known adapter. */
export function isSupportedKey(key: string): boolean {
  return ADAPTERS.some((adapter) => adapter.key === key);
}

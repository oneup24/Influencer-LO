'use client';

import { useCallback, useEffect, useState } from 'react';

export interface ChannelStatusInfo {
  key: string;
  label: string;
  connected: boolean;
  accountId: string | null;
  scopes: string[];
  detail: string;
}

interface ChannelsStatusResponse {
  channels: ChannelStatusInfo[];
}

/**
 * Reads the channel connection status from the server.
 *
 * The status endpoint never returns credentials — only connection flags,
 * the account id and the granted scopes.
 */
export function useChannelStatus() {
  const [channels, setChannels] = useState<ChannelStatusInfo[] | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/channels/status', { cache: 'no-store' });
      if (!res.ok) throw new Error(`status request failed: ${res.status}`);
      const data = (await res.json()) as ChannelsStatusResponse;
      setChannels(Array.isArray(data.channels) ? data.channels : []);
    } catch {
      setChannels([]);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/channels/status', { cache: 'no-store', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: ChannelsStatusResponse) => {
        setChannels(Array.isArray(data.channels) ? data.channels : []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setChannels([]);
      });

    return () => controller.abort();
  }, []);

  const meta = channels?.find((c) => c.key === 'meta') ?? null;

  return {
    channels: channels ?? [],
    meta,
    loading: channels === null,
    refresh,
  };
}

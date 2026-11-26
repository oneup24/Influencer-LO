import type {
  ChannelAdapter,
  ChannelCapabilities,
  ChannelStatus,
  CreatorProfile,
  DirectMessagePayload,
  InboundMessage,
  OAuthStart,
  SendResult,
  TokenSet
} from './types';

/**
 * TikTok Business API adapter — stub only.
 *
 * No TikTok API call is implemented yet; every network-facing method throws so
 * the UI can surface an explicit "not wired up" state instead of failing
 * silently.
 */

const capabilities: ChannelCapabilities = {
  sendDm: false,
  fetchProfile: false,
  receiveWebhook: false,
  templates: false,
  messagingWindow: false
};

export const tiktokAdapter: ChannelAdapter = {
  key: 'tiktok',
  label: 'TikTok Business API',
  capabilities,

  startOAuth(input: { redirectUri: string; state: string }): OAuthStart {
    void input;
    throw new Error(
      'TikTok startOAuth is not implemented yet — wire up the TikTok Business API in src/channels/tiktok.ts.'
    );
  },

  handleCallback(params: Record<string, string>): TokenSet {
    void params;
    throw new Error(
      'TikTok handleCallback is not implemented yet — wire up the TikTok Business API in src/channels/tiktok.ts.'
    );
  },

  async sendDm(payload: DirectMessagePayload, tokens: TokenSet): Promise<SendResult> {
    void payload;
    void tokens;
    throw new Error(
      'TikTok sendDm is not implemented yet — wire up the TikTok Business API in src/channels/tiktok.ts.'
    );
  },

  async fetchProfile(profileUrl: string, tokens: TokenSet): Promise<CreatorProfile> {
    void profileUrl;
    void tokens;
    throw new Error(
      'TikTok fetchProfile is not implemented yet — wire up the TikTok Business API in src/channels/tiktok.ts.'
    );
  },

  verifyWebhook(rawBody: string, headers: Record<string, string | undefined>): boolean {
    void rawBody;
    void headers;
    return false;
  },

  parseWebhook(rawBody: string): InboundMessage[] {
    void rawBody;
    return [];
  },

  getStatus(): ChannelStatus {
    return {
      key: 'tiktok',
      label: 'TikTok Business API',
      connected: false,
      accountId: null,
      scopes: [],
      detail: 'Not configured — TikTok adapter is a stub'
    };
  }
};

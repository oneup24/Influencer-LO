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
 * YouTube Data API adapter — stub only.
 *
 * No YouTube API call is implemented yet; every network-facing method throws so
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

export const youtubeAdapter: ChannelAdapter = {
  key: 'youtube',
  label: 'YouTube Data API',
  capabilities,

  startOAuth(input: { redirectUri: string; state: string }): OAuthStart {
    void input;
    throw new Error(
      'YouTube startOAuth is not implemented yet — wire up the YouTube Data API in src/channels/youtube.ts.'
    );
  },

  handleCallback(params: Record<string, string>): TokenSet {
    void params;
    throw new Error(
      'YouTube handleCallback is not implemented yet — wire up the YouTube Data API in src/channels/youtube.ts.'
    );
  },

  async sendDm(payload: DirectMessagePayload, tokens: TokenSet): Promise<SendResult> {
    void payload;
    void tokens;
    throw new Error(
      'YouTube sendDm is not implemented yet — wire up the YouTube Data API in src/channels/youtube.ts.'
    );
  },

  async fetchProfile(profileUrl: string, tokens: TokenSet): Promise<CreatorProfile> {
    void profileUrl;
    void tokens;
    throw new Error(
      'YouTube fetchProfile is not implemented yet — wire up the YouTube Data API in src/channels/youtube.ts.'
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
      key: 'youtube',
      label: 'YouTube Data API',
      connected: false,
      accountId: null,
      scopes: [],
      detail: 'Not configured — YouTube adapter is a stub'
    };
  }
};

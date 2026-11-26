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
import { verifyMetaSignature } from '@/server/meta-signature';

/**
 * Meta Graph API adapter (Instagram DM + Facebook Messenger).
 *
 * Every outbound Graph API call is intentionally stubbed in this milestone —
 * no request ever leaves the process. The OAuth/webhook plumbing around it is
 * real so the integration surface can be exercised end to end.
 */

const META_SCOPES = ['instagram_manage_messages', 'pages_messaging'];

const capabilities: ChannelCapabilities = {
  sendDm: true,
  fetchProfile: true,
  receiveWebhook: true,
  templates: true,
  messagingWindow: true
};

/** Narrow an unknown value to a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export const metaAdapter: ChannelAdapter = {
  key: 'meta',
  label: 'Meta Graph API (IG DM & FB Messenger)',
  capabilities,

  startOAuth(input: { redirectUri: string; state: string }): OAuthStart {
    const appId = process.env.META_APP_ID;

    // Without an app id the flow stays exercisable against our own stub.
    if (!appId) {
      const separator = input.redirectUri.includes('?') ? '&' : '?';
      const stubUrl = `${input.redirectUri}${separator}stub=meta&state=${encodeURIComponent(input.state)}`;
      return { authorizeUrl: stubUrl, state: input.state };
    }

    const authorizeUrl =
      `https://www.facebook.com/${appId}/oauth/authorize` +
      `?client_id=${encodeURIComponent(appId)}` +
      `&redirect_uri=${encodeURIComponent(input.redirectUri)}` +
      `&state=${encodeURIComponent(input.state)}` +
      `&response_type=code` +
      `&scope=instagram_manage_messages,pages_messaging`;

    return { authorizeUrl, state: input.state };
  },

  handleCallback(params: Record<string, string>): TokenSet {
    const providerError = params.error;
    if (providerError) {
      const providerCode = params.error_code ? ` (code ${params.error_code})` : '';
      throw new Error(`Meta OAuth failed: ${providerError}${providerCode}`);
    }

    if (params.code) {
      // Token exchange is not implemented in this milestone.
      return { accessToken: '', tokenType: 'bearer', expiresAt: null, scopes: [...META_SCOPES] };
    }

    throw new Error('Meta OAuth callback is missing the "code" parameter');
  },

  async sendDm(payload: DirectMessagePayload, tokens: TokenSet): Promise<SendResult> {
    void payload;
    void tokens;
    throw new Error(
      'Meta sendDm is not implemented yet — wire up the Graph API call in src/channels/meta.ts. ' +
        'Intended behaviour: post to the Graph API messaging endpoint while the 24-hour messaging ' +
        'window is open (windowClosed = false), and fall back to an approved message template ' +
        '(windowClosed = true) when the window has closed.'
    );
  },

  async fetchProfile(profileUrl: string, tokens: TokenSet): Promise<CreatorProfile> {
    void profileUrl;
    void tokens;
    throw new Error(
      'Meta fetchProfile is not implemented yet — wire up the Graph API call in src/channels/meta.ts.'
    );
  },

  verifyWebhook(rawBody: string, headers: Record<string, string | undefined>): boolean {
    return verifyMetaSignature(
      rawBody,
      headers['x-hub-signature-256'],
      process.env.META_APP_SECRET ?? ''
    );
  },

  parseWebhook(rawBody: string): InboundMessage[] {
    let payload: unknown;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      // Malformed payloads are ignored rather than surfaced to the provider.
      return [];
    }

    if (!isRecord(payload)) return [];

    const entries = Array.isArray(payload.entry) ? payload.entry : [];
    const messages: InboundMessage[] = [];

    for (const entry of entries) {
      if (!isRecord(entry)) continue;

      const events = Array.isArray(entry.messaging) ? entry.messaging : [];
      for (const event of events) {
        if (!isRecord(event)) continue;

        const message = isRecord(event.message) ? event.message : null;
        if (!message) continue;

        const text = typeof message.text === 'string' ? message.text : '';
        // Attachment-only messages carry no text and are skipped.
        if (!text) continue;

        const sender = isRecord(event.sender) ? event.sender : null;
        const recipient = isRecord(event.recipient) ? event.recipient : null;
        const timestamp =
          typeof event.timestamp === 'number' && Number.isFinite(event.timestamp)
            ? event.timestamp
            : Date.now();

        messages.push({
          conversationId: typeof recipient?.id === 'string' ? recipient.id : '',
          platform: 'Instagram',
          from: typeof sender?.id === 'string' ? sender.id : '',
          text,
          receivedAt: new Date(timestamp).toISOString()
        });
      }
    }

    return messages;
  },

  getStatus(): ChannelStatus {
    const pageToken = process.env.META_PAGE_ACCESS_TOKEN;
    const igAccountId = process.env.META_IG_ACCOUNT_ID ?? null;
    const connected = Boolean(pageToken && igAccountId);

    return {
      key: 'meta',
      label: 'Meta Graph API (IG DM & FB Messenger)',
      connected,
      accountId: igAccountId,
      scopes: [...META_SCOPES],
      detail: connected
        ? 'IG DM & FB Messenger Linked'
        : 'Not connected — set META_PAGE_ACCESS_TOKEN & META_IG_ACCOUNT_ID'
    };
  }
};

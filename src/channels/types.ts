/**
 * Channel adapter contract.
 *
 * Every external platform (Meta / TikTok / YouTube / ...) is implemented as a
 * `ChannelAdapter`. The UI never talks to a platform directly — it only knows
 * the platform-agnostic shapes declared here. Adding a new platform therefore
 * means adding one adapter file and registering it; no UI change required.
 */

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export interface TokenSet {
  accessToken: string;
  tokenType: string;
  /** Epoch milliseconds, or null when the token does not expire. */
  expiresAt: number | null;
  scopes: string[];
}

export interface OAuthStart {
  authorizeUrl: string;
  state: string;
}

/* ------------------------------------------------------------------ */
/* Platform-agnostic payloads                                          */
/* ------------------------------------------------------------------ */

export interface CreatorProfile {
  platform: string;
  handle: string;
  profileUrl: string;
  followers: number | null;
  followersLabel: string;
  engagementRate: number | null;
  bio: string;
}

export interface DirectMessagePayload {
  /** Platform-scoped recipient identifier (IG user id, FB page-scoped id, ...). */
  to: string;
  text: string;
  /** Approved template id — required when the 24h messaging window is closed. */
  templateId?: string;
}

export interface SendResult {
  ok: boolean;
  messageId: string;
  conversationId: string;
  sentAt: string;
  /** Set when the send was rejected because the messaging window had closed. */
  windowClosed?: boolean;
  reason?: string;
}

export interface InboundMessage {
  conversationId: string;
  platform: string;
  from: string;
  text: string;
  receivedAt: string;
}

/* ------------------------------------------------------------------ */
/* Adapter                                                             */
/* ------------------------------------------------------------------ */

export interface ChannelCapabilities {
  sendDm: boolean;
  fetchProfile: boolean;
  receiveWebhook: boolean;
  /** Supports approved template messages (needed outside the messaging window). */
  templates: boolean;
  /** Enforces a 24-hour inbound messaging window. */
  messagingWindow: boolean;
}

export interface ChannelStatus {
  key: string;
  label: string;
  connected: boolean;
  accountId: string | null;
  scopes: string[];
  detail: string;
}

export interface ChannelAdapter {
  key: string;
  label: string;
  capabilities: ChannelCapabilities;

  /** Build the provider authorize URL the user is redirected to. */
  startOAuth(input: { redirectUri: string; state: string }): OAuthStart;

  /** Exchange the provider callback query params for a token set. */
  handleCallback(params: Record<string, string>): TokenSet;

  /** Send one direct message. */
  sendDm(payload: DirectMessagePayload, tokens: TokenSet): Promise<SendResult>;

  /** Fetch a creator profile from a profile URL. */
  fetchProfile(profileUrl: string, tokens: TokenSet): Promise<CreatorProfile>;

  /** Verify the provider webhook signature against the raw request body. */
  verifyWebhook(rawBody: string, headers: Record<string, string | undefined>): boolean;

  /** Parse an inbound webhook payload into platform-agnostic messages. */
  parseWebhook(rawBody: string): InboundMessage[];

  /** Current connection status, safe to expose to the UI (never leaks secrets). */
  getStatus(): ChannelStatus;
}

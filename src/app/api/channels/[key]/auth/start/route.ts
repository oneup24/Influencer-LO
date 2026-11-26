import { randomBytes } from 'node:crypto';

import { getAdapter } from '@/channels/registry';

export const dynamic = 'force-dynamic';

/**
 * Start a channel OAuth flow.
 *
 * Returns the provider authorize URL plus the state that must be echoed back
 * on the callback.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
): Promise<Response> {
  const { key } = await params;

  const adapter = getAdapter(key);
  if (!adapter) {
    return Response.json({ error: `Unknown channel: ${key}` }, { status: 404 });
  }

  const state = randomBytes(16).toString('hex');
  const origin = new URL(request.url).origin;
  const redirectUri = `${origin}/api/channels/${encodeURIComponent(key)}/auth/callback`;

  const { authorizeUrl } = adapter.startOAuth({ redirectUri, state });

  return Response.json({ authorizeUrl, state });
}

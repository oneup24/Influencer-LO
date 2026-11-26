import { getAdapter } from '@/channels/registry';

export const dynamic = 'force-dynamic';

/**
 * OAuth callback for a channel.
 *
 * The access token is never echoed back to the client — only the resulting
 * scopes and expiry.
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

  const searchParams = new URL(request.url).searchParams;
  const providerError = searchParams.get('error');
  if (providerError) {
    return Response.json(
      {
        error: providerError,
        errorCode: searchParams.get('error_code'),
        errorDescription: searchParams.get('error_description')
      },
      { status: 400 }
    );
  }

  const code = searchParams.get('code') ?? '';
  const state = searchParams.get('state') ?? '';
  const errorDescription = searchParams.get('error_description') ?? '';

  try {
    const tokens = adapter.handleCallback({ code, state, error_description: errorDescription });
    return Response.json({
      connected: true,
      scopes: tokens.scopes,
      expiresAt: tokens.expiresAt
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'OAuth callback failed' },
      { status: 400 }
    );
  }
}

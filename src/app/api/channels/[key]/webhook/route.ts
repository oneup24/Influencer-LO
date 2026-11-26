import { getAdapter } from '@/channels/registry';

export const dynamic = 'force-dynamic';

/**
 * Inbound provider webhook.
 *
 * The body is read as raw text because the signature is computed over the
 * exact bytes Meta signed — re-serialising the parsed JSON would break it.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
): Promise<Response> {
  const { key } = await params;

  const adapter = getAdapter(key);
  if (!adapter) {
    return Response.json({ error: `Unknown channel: ${key}` }, { status: 404 });
  }

  const rawBody = await request.text();

  const headers: Record<string, string | undefined> = {};
  request.headers.forEach((value, name) => {
    headers[name] = value;
  });

  if (!adapter.verifyWebhook(rawBody, headers)) {
    return Response.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  const messages = adapter.parseWebhook(rawBody);

  return Response.json({ received: messages.length, messages });
}

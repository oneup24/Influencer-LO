import { getAllStatuses } from '@/channels/registry';

export const dynamic = 'force-dynamic';

/** Connection status of every registered channel adapter. */
export function GET(): Response {
  return Response.json({ channels: getAllStatuses() });
}

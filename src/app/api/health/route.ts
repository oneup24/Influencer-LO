export const dynamic = 'force-dynamic';

/** Liveness probe for the dashboard API. */
export function GET(): Response {
  return Response.json({
    status: 'ok',
    service: 'pulsekol',
    timestamp: new Date().toISOString()
  });
}

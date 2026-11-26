import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Meta webhook signature helpers.
 *
 * Meta signs the raw request body with the app secret and sends the digest in
 * the `x-hub-signature-256` header as `sha256=<hex>`. The raw body bytes must
 * be verified — re-serialising the parsed JSON changes the bytes and breaks
 * the HMAC.
 */

const SIGNATURE_PREFIX = 'sha256=';
const HEX_DIGEST_PATTERN = /^[0-9a-f]{64}$/;

/** Compute the `sha256=<hex>` signature Meta would send for this body. */
export function computeMetaSignature(rawBody: string, appSecret: string): string {
  const digest = createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');
  return `${SIGNATURE_PREFIX}${digest}`;
}

/**
 * Verify the `x-hub-signature-256` header against the raw request body.
 * Returns false for a missing, malformed or mismatching signature.
 */
export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  appSecret: string
): boolean {
  if (!signatureHeader || !appSecret) return false;

  const trimmed = signatureHeader.trim();
  if (!trimmed.startsWith(SIGNATURE_PREFIX)) return false;

  const providedHex = trimmed.slice(SIGNATURE_PREFIX.length).trim().toLowerCase();
  if (!HEX_DIGEST_PATTERN.test(providedHex)) return false;

  const expectedHex = createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');

  const provided = Buffer.from(providedHex, 'utf8');
  const expected = Buffer.from(expectedHex, 'utf8');
  // timingSafeEqual throws when the buffers have different lengths.
  if (provided.length !== expected.length) return false;

  return timingSafeEqual(provided, expected);
}
